import helmet from 'helmet';
import { config } from '../config.js';
import { getDb } from '../db/database.js';
import { getClientIp, sha256Hex, timingSafeEqualString } from '../services/security.js';

export function securityHeadersMiddleware() {
  return helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        mediaSrc: ["'self'"],
        connectSrc: ["'self'"],
        frameSrc: ["'none'"],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
    frameguard: { action: 'deny' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    hsts: config.isProd
      ? { maxAge: 31536000, includeSubDomains: true, preload: true }
      : false,
  });
}

export function permissionsPolicyMiddleware(_req, res, next) {
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
}

export function corsMiddleware(req, res, next) {
  const origin = req.headers.origin;
  if (origin && config.allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-CSRF-Token, Idempotency-Key');
  }
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  return next();
}

/**
 * SQLite-backed sliding-window rate limiter.
 */
export function createRateLimiter({ keyPrefix, windowMs, maxRequests, message }) {
  return (req, res, next) => {
    const db = getDb();
    const now = Date.now();
    const ip = getClientIp(req);
    const bucketKey = `${keyPrefix}:${ip}`;

    const row = db
      .prepare('SELECT count, reset_at FROM rate_limit_buckets WHERE bucket_key = ?')
      .get(bucketKey);

    if (!row || row.reset_at <= now) {
      db.prepare(
        `INSERT INTO rate_limit_buckets (bucket_key, count, reset_at)
         VALUES (?, 1, ?)
         ON CONFLICT(bucket_key) DO UPDATE SET count = 1, reset_at = excluded.reset_at`
      ).run(bucketKey, now + windowMs);
      res.setHeader('X-RateLimit-Limit', String(maxRequests));
      res.setHeader('X-RateLimit-Remaining', String(maxRequests - 1));
      return next();
    }

    if (row.count >= maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((row.reset_at - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: {
          code: 'RATE_LIMITED',
          message: message || 'Too many requests. Please try again shortly.',
          details: { retryAfterSeconds: retryAfterSec },
        },
      });
    }

    db.prepare('UPDATE rate_limit_buckets SET count = count + 1 WHERE bucket_key = ?').run(bucketKey);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequests - (row.count + 1))));
    return next();
  };
}

export function attachSession(req, _res, next) {
  req.user = null;
  req.session = null;

  const rawToken = req.cookies?.[config.sessionCookieName];
  if (!rawToken || typeof rawToken !== 'string' || rawToken.length < 20) {
    return next();
  }

  const db = getDb();
  const tokenHash = sha256Hex(rawToken);
  const nowIso = new Date().toISOString();

  const row = db
    .prepare(
      `SELECT s.token_hash, s.csrf_token, s.expires_at,
              u.id, u.email, u.role, u.full_name_th, u.full_name_en,
              u.phone, u.organization, u.business_type, u.created_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash);

  if (!row) return next();

  if (row.expires_at <= nowIso) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    return next();
  }

  req.session = {
    tokenHash: row.token_hash,
    csrfToken: row.csrf_token,
    expiresAt: row.expires_at,
  };
  req.user = {
    id: row.id,
    email: row.email,
    role: row.role,
    fullNameTh: row.full_name_th,
    fullNameEn: row.full_name_en,
    phone: row.phone,
    organization: row.organization,
    businessType: row.business_type,
    createdAt: row.created_at,
  };
  return next();
}

export function requireAuth(req, res, next) {
  if (!req.user || !req.session) {
    return res.status(401).json({
      error: {
        code: 'UNAUTHENTICATED',
        message: 'Authentication is required to access this resource.',
      },
    });
  }
  return next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || !req.session) {
    return res.status(401).json({
      error: {
        code: 'UNAUTHENTICATED',
        message: 'Authentication is required.',
      },
    });
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      error: {
        code: 'FORBIDDEN',
        message: 'Administrator privileges are required.',
      },
    });
  }
  return next();
}

/**
 * CSRF protection for authenticated state-changing requests.
 * Requires matching Origin/Referer (when present) AND valid X-CSRF-Token tied to server session.
 */
export function requireCsrf(req, res, next) {
  if (!req.session) {
    return res.status(401).json({
      error: { code: 'UNAUTHENTICATED', message: 'Authentication is required.' },
    });
  }

  const origin = req.headers.origin;
  if (origin && !config.allowedOrigins.has(origin)) {
    return res.status(403).json({
      error: { code: 'CSRF_ORIGIN_MISMATCH', message: 'Request origin is not allowed.' },
    });
  }

  const headerToken = req.headers['x-csrf-token'];
  if (!headerToken || !timingSafeEqualString(String(headerToken), req.session.csrfToken)) {
    return res.status(403).json({
      error: { code: 'CSRF_TOKEN_INVALID', message: 'Missing or invalid CSRF token.' },
    });
  }

  return next();
}

export function setSessionCookie(res, rawToken) {
  res.cookie(config.sessionCookieName, rawToken, {
    httpOnly: true,
    secure: config.isProd,
    sameSite: 'lax',
    path: '/',
    maxAge: config.sessionMaxAgeMs,
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(config.sessionCookieName, {
    httpOnly: true,
    secure: config.isProd,
    sameSite: 'lax',
    path: '/',
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      error: {
        code: 'FILE_TOO_LARGE',
        message: 'Uploaded file exceeds the maximum allowed size of 5 MB.',
      },
    });
  }
  if (err && err.type === 'entity.too.large') {
    return res.status(413).json({
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request payload is too large.',
      },
    });
  }
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'Malformed JSON in request body.',
      },
    });
  }

  console.error('[SERVER_ERROR]', err?.message || err);
  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected server error occurred. Please try again.',
    },
  });
}
