import express from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { config } from '../config.js';
import { getDb } from '../db/database.js';
import {
  generatePaymentRef,
  generateSecureToken,
  getClientIp,
  hashPassword,
  sha256Hex,
  verifyPassword,
  writeAuditLog,
} from '../services/security.js';
import {
  clearSessionCookie,
  createRateLimiter,
  requireAuth,
  requireCsrf,
  setSessionCookie,
} from '../middleware/security.js';

const router = express.Router();

const authLimiter = createRateLimiter({
  keyPrefix: 'auth',
  windowMs: 15 * 60 * 1000,
  maxRequests: 25,
  message: 'Too many authentication attempts. Please wait 15 minutes.',
});

const passwordSchema = z
  .string()
  .min(10, 'Password must be at least 10 characters long')
  .max(128, 'Password must not exceed 128 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

const registerSchema = z.object({
  email: z.string().trim().email('Invalid email address').max(160).transform((v) => v.toLowerCase()),
  password: passwordSchema,
  fullNameTh: z.string().trim().min(2, 'Thai full name is required').max(120),
  fullNameEn: z
    .string()
    .trim()
    .min(2, 'English full name is required')
    .max(120)
    .regex(/^[A-Za-z.\-'\s]+$/, 'English full name must use Latin letters'),
  phone: z
    .string()
    .trim()
    .min(9, 'Phone number must be 9–15 characters')
    .max(20)
    .regex(/^[0-9+\-\s()]+$/, 'Invalid phone format'),
  organization: z.string().trim().min(1, 'Workplace or restaurant name is required').max(140),
  businessType: z.enum(['restaurant', 'cafe', 'hotel', 'catering', 'bakery', 'other']).default('restaurant'),
  pdpaConsent: z.literal(true, {
    error: 'You must accept the PDPA privacy notice to register',
  }),
});

const loginSchema = z.object({
  email: z.string().trim().email().max(160).transform((v) => v.toLowerCase()),
  password: z.string().min(1).max(128),
});

const updateProfileSchema = z.object({
  fullNameTh: z.string().trim().min(2).max(120).optional(),
  fullNameEn: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[A-Za-z.\-'\s]+$/)
    .optional(),
  phone: z
    .string()
    .trim()
    .min(9)
    .max(20)
    .regex(/^[0-9+\-\s()]+$/)
    .optional(),
  organization: z.string().trim().min(1).max(140).optional(),
  businessType: z.enum(['restaurant', 'cafe', 'hotel', 'catering', 'bakery', 'other']).optional(),
});

function createUserSession(db, userId, req, res) {
  const rawToken = generateSecureToken(32);
  const tokenHash = sha256Hex(rawToken);
  const csrfToken = generateSecureToken(24);
  const nowIso = new Date().toISOString();
  const expiresAt = new Date(Date.now() + config.sessionMaxAgeMs).toISOString();

  db.prepare(
    `INSERT INTO sessions (token_hash, user_id, csrf_token, ip_address, user_agent, expires_at, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    tokenHash,
    userId,
    csrfToken,
    getClientIp(req),
    String(req.headers['user-agent'] || '').slice(0, 250),
    expiresAt,
    nowIso
  );

  setSessionCookie(res, rawToken);
  return csrfToken;
}

function ensurePaymentRecord(db, userId) {
  const existing = db.prepare('SELECT id, payment_ref FROM payments WHERE user_id = ?').get(userId);
  if (existing) return existing;

  const nowIso = new Date().toISOString();
  const id = crypto.randomUUID();
  const paymentRef = generatePaymentRef();
  db.prepare(
    `INSERT INTO payments (id, user_id, payment_ref, amount_thb, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'UNPAID', ?, ?)`
  ).run(id, userId, paymentRef, config.courseFeeThb, nowIso, nowIso);
  return { id, payment_ref: paymentRef };
}

router.post('/register', authLimiter, (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Please review the highlighted registration fields.',
        details: parsed.error.flatten().fieldErrors,
      },
    });
  }

  const db = getDb();
  const data = parsed.data;
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(data.email);
  if (existing) {
    return res.status(409).json({
      error: {
        code: 'EMAIL_EXISTS',
        message: 'An account with this email already exists. Please sign in.',
      },
    });
  }

  const userId = crypto.randomUUID();
  const { hash, salt } = hashPassword(data.password);
  const nowIso = new Date().toISOString();

  db.prepare(
    `INSERT INTO users (
       id, email, password_hash, password_salt, role,
       full_name_th, full_name_en, phone, organization, business_type,
       pdpa_consent_at, last_login_at, created_at, updated_at
     ) VALUES (?, ?, ?, ?, 'learner', ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    userId,
    data.email,
    hash,
    salt,
    data.fullNameTh,
    data.fullNameEn,
    data.phone,
    data.organization,
    data.businessType,
    nowIso,
    nowIso,
    nowIso,
    nowIso
  );

  const payment = ensurePaymentRecord(db, userId);
  const csrfToken = createUserSession(db, userId, req, res);

  writeAuditLog({
    eventType: 'USER_REGISTERED',
    actorUserId: userId,
    targetType: 'user',
    targetId: userId,
    req,
    metadata: { businessType: data.businessType, paymentRef: payment.payment_ref },
  });

  return res.status(201).json({
    user: {
      id: userId,
      email: data.email,
      role: 'learner',
      fullNameTh: data.fullNameTh,
      fullNameEn: data.fullNameEn,
      phone: data.phone,
      organization: data.organization,
      businessType: data.businessType,
    },
    csrfToken,
  });
});

router.post('/login', authLimiter, (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Email and password are required.',
      },
    });
  }

  const db = getDb();
  const { email, password } = parsed.data;
  const userRow = db
    .prepare(
      `SELECT id, email, password_hash, password_salt, role, full_name_th, full_name_en,
              phone, organization, business_type, failed_login_attempts, locked_until
       FROM users WHERE email = ?`
    )
    .get(email);

  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  if (!userRow) {
    // Perform dummy scrypt work to mitigate user-enumeration timing attacks
    verifyPassword(password, '00'.repeat(64), '00'.repeat(16));
    writeAuditLog({
      eventType: 'LOGIN_FAILED_UNKNOWN_EMAIL',
      req,
      metadata: { emailHash: sha256Hex(email).slice(0, 12) },
    });
    return res.status(401).json({
      error: {
        code: 'INVALID_CREDENTIALS',
        message: 'Invalid email or password.',
      },
    });
  }

  if (userRow.locked_until && new Date(userRow.locked_until).getTime() > nowMs) {
    const remainingSec = Math.ceil((new Date(userRow.locked_until).getTime() - nowMs) / 1000);
    writeAuditLog({
      eventType: 'LOGIN_BLOCKED_LOCKED',
      actorUserId: userRow.id,
      req,
    });
    return res.status(423).json({
      error: {
        code: 'ACCOUNT_LOCKED',
        message: 'Account temporarily locked due to repeated failed sign-in attempts.',
        details: { retryAfterSeconds: remainingSec },
      },
    });
  }

  const passwordValid = verifyPassword(password, userRow.password_hash, userRow.password_salt);
  if (!passwordValid) {
    const nextFailures = (userRow.failed_login_attempts || 0) + 1;
    const lockedUntil =
      nextFailures >= config.maxLoginFailures
        ? new Date(nowMs + config.lockoutDurationMs).toISOString()
        : null;

    db.prepare(
      `UPDATE users SET failed_login_attempts = ?, locked_until = ?, updated_at = ? WHERE id = ?`
    ).run(nextFailures, lockedUntil, nowIso, userRow.id);

    writeAuditLog({
      eventType: lockedUntil ? 'ACCOUNT_LOCKED' : 'LOGIN_FAILED',
      actorUserId: userRow.id,
      req,
      metadata: { failedAttempts: nextFailures },
    });

    return res.status(lockedUntil ? 423 : 401).json({
      error: {
        code: lockedUntil ? 'ACCOUNT_LOCKED' : 'INVALID_CREDENTIALS',
        message: lockedUntil
          ? 'Too many failed attempts. Your account is locked for 15 minutes.'
          : 'Invalid email or password.',
      },
    });
  }

  // Rotate any previous session token if cookie existed
  if (req.session?.tokenHash) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(req.session.tokenHash);
  }

  db.prepare(
    `UPDATE users
     SET failed_login_attempts = 0, locked_until = NULL, last_login_at = ?, updated_at = ?
     WHERE id = ?`
  ).run(nowIso, nowIso, userRow.id);

  if (userRow.role === 'learner') {
    ensurePaymentRecord(db, userRow.id);
  }

  const csrfToken = createUserSession(db, userRow.id, req, res);

  writeAuditLog({
    eventType: 'LOGIN_SUCCESS',
    actorUserId: userRow.id,
    req,
  });

  return res.json({
    user: {
      id: userRow.id,
      email: userRow.email,
      role: userRow.role,
      fullNameTh: userRow.full_name_th,
      fullNameEn: userRow.full_name_en,
      phone: userRow.phone,
      organization: userRow.organization,
      businessType: userRow.business_type,
    },
    csrfToken,
  });
});

router.post('/logout', requireAuth, requireCsrf, (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(req.session.tokenHash);
  clearSessionCookie(res);
  writeAuditLog({
    eventType: 'LOGOUT',
    actorUserId: req.user.id,
    req,
  });
  return res.json({ ok: true });
});

router.get('/me', (req, res) => {
  if (!req.user || !req.session) {
    return res.json({ authenticated: false, user: null, csrfToken: null });
  }
  return res.json({
    authenticated: true,
    user: req.user,
    csrfToken: req.session.csrfToken,
  });
});

router.patch('/profile', requireAuth, requireCsrf, (req, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid profile details.',
        details: parsed.error.flatten().fieldErrors,
      },
    });
  }

  const db = getDb();
  // Lock legal certificate name once certificate is issued
  const issuedCert = db
    .prepare("SELECT cert_code FROM certificates WHERE user_id = ? AND status = 'ACTIVE'")
    .get(req.user.id);

  const updates = parsed.data;
  if (issuedCert && (updates.fullNameTh || updates.fullNameEn)) {
    return res.status(409).json({
      error: {
        code: 'CERTIFICATE_NAME_LOCKED',
        message: 'Certificate holder name cannot be changed after issuance. Contact R&B Transolution support.',
      },
    });
  }

  const nowIso = new Date().toISOString();
  db.prepare(
    `UPDATE users
     SET full_name_th = COALESCE(?, full_name_th),
         full_name_en = COALESCE(?, full_name_en),
         phone = COALESCE(?, phone),
         organization = COALESCE(?, organization),
         business_type = COALESCE(?, business_type),
         updated_at = ?
     WHERE id = ?`
  ).run(
    updates.fullNameTh ?? null,
    updates.fullNameEn ?? null,
    updates.phone ?? null,
    updates.organization ?? null,
    updates.businessType ?? null,
    nowIso,
    req.user.id
  );

  const refreshed = db
    .prepare(
      `SELECT id, email, role, full_name_th, full_name_en, phone, organization, business_type
       FROM users WHERE id = ?`
    )
    .get(req.user.id);

  writeAuditLog({
    eventType: 'PROFILE_UPDATED',
    actorUserId: req.user.id,
    req,
  });

  return res.json({
    user: {
      id: refreshed.id,
      email: refreshed.email,
      role: refreshed.role,
      fullNameTh: refreshed.full_name_th,
      fullNameEn: refreshed.full_name_en,
      phone: refreshed.phone,
      organization: refreshed.organization,
      businessType: refreshed.business_type,
    },
  });
});

/**
 * PDPA Data Portability: Export authenticated user's own personal records.
 */
router.get('/account/export', requireAuth, (req, res) => {
  const db = getDb();
  const progress = db.prepare('SELECT module_id, completed_at FROM module_progress WHERE user_id = ?').all(req.user.id);
  const attempts = db
    .prepare('SELECT id, score_percent, passed, status, started_at, submitted_at FROM exam_attempts WHERE user_id = ?')
    .all(req.user.id);
  const payment = db
    .prepare('SELECT payment_ref, amount_thb, status, bank_name, transfer_amount, submitted_at, verified_at FROM payments WHERE user_id = ?')
    .get(req.user.id);
  const certificate = db
    .prepare('SELECT cert_code, score_percent, issued_at, status FROM certificates WHERE user_id = ?')
    .get(req.user.id);

  writeAuditLog({ eventType: 'PDPA_DATA_EXPORTED', actorUserId: req.user.id, req });

  return res.json({
    exportedAt: new Date().toISOString(),
    profile: req.user,
    moduleProgress: progress,
    examAttempts: attempts,
    payment: payment || null,
    certificate: certificate || null,
  });
});

/**
 * PDPA Right to Erasure: Permanently delete learner account and sessions.
 */
router.delete('/account', requireAuth, requireCsrf, (req, res) => {
  if (req.user.role === 'admin') {
    return res.status(403).json({
      error: { code: 'ADMIN_DELETE_BLOCKED', message: 'Admin accounts cannot self-delete.' },
    });
  }
  const db = getDb();
  const userId = req.user.id;
  db.prepare('DELETE FROM users WHERE id = ?').run(userId);
  clearSessionCookie(res);
  writeAuditLog({
    eventType: 'PDPA_ACCOUNT_DELETED',
    actorUserId: userId,
    targetType: 'user',
    targetId: userId,
    req,
  });
  return res.json({ ok: true });
});

export default router;
