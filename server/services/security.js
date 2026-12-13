import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config.js';
import { getDb } from '../db/database.js';

const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
const SCRYPT_KEYLEN = 64;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEYLEN, SCRYPT_PARAMS);
  return { hash: derived.toString('hex'), salt };
}

export function verifyPassword(password, storedHash, storedSalt) {
  if (!password || !storedHash || !storedSalt) return false;
  const derived = crypto.scryptSync(password, storedSalt, SCRYPT_KEYLEN, SCRYPT_PARAMS);
  const expected = Buffer.from(storedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function generateSecureToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function sha256Hex(input) {
  return crypto.createHash('sha256').update(input).digest('hex');
}

export function timingSafeEqualString(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function generatePaymentRef() {
  const now = new Date();
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const bytes = crypto.randomBytes(6);
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return `FH-${yy}${mm}-${code}`;
}

export function generateCertCode() {
  const year = new Date().getUTCFullYear();
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  const bytes = crypto.randomBytes(8);
  let suffix = '';
  for (let i = 0; i < 8; i += 1) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `RNB-FH-${year}-${suffix}`;
}

export function signCertificatePayload({ certCode, userId, recipientNameEn, scorePercent, issuedAt }) {
  const payload = [certCode, userId, recipientNameEn, String(scorePercent), issuedAt].join('|');
  return crypto.createHmac('sha256', config.certHmacSecret).update(payload).digest('hex');
}

export function verifyCertificateSignature(certRow) {
  const expected = signCertificatePayload({
    certCode: certRow.cert_code,
    userId: certRow.user_id,
    recipientNameEn: certRow.recipient_name_en,
    scorePercent: certRow.score_percent,
    issuedAt: certRow.issued_at,
  });
  return timingSafeEqualString(expected, certRow.hmac_signature);
}

export function verifyLineSignature(rawBodyBuffer, signatureHeader) {
  if (!config.line.channelSecret || !signatureHeader || !Buffer.isBuffer(rawBodyBuffer)) {
    return false;
  }
  const computed = crypto
    .createHmac('sha256', config.line.channelSecret)
    .update(rawBodyBuffer)
    .digest('base64');
  return timingSafeEqualString(computed, signatureHeader);
}

/**
 * Inspect file magic bytes to allowlist strictly JPEG, PNG, or WEBP slip images.
 * File extensions and Content-Type headers are untrusted.
 */
export function detectSafeImageType(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mime: 'image/jpeg', ext: '.jpg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: '.png' };
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { mime: 'image/webp', ext: '.webp' };
  }
  return null;
}

/**
 * Safely resolve a stored upload file strictly inside config.uploadsDir.
 * Prevents path traversal and symlink escapes.
 */
export function resolveSafeUploadPath(fileName) {
  if (!fileName || typeof fileName !== 'string') return null;
  if (!/^[a-f0-9-]{36}\.(jpg|png|webp)$/.test(fileName)) return null;

  const rootDir = fs.realpathSync(config.uploadsDir);
  const candidate = path.resolve(rootDir, fileName);
  if (!candidate.startsWith(rootDir + path.sep)) return null;
  if (!fs.existsSync(candidate)) return null;
  const resolved = fs.realpathSync(candidate);
  if (!resolved.startsWith(rootDir + path.sep)) return null;
  return resolved;
}

export function writeAuditLog({ eventType, actorUserId = null, targetType = null, targetId = null, req = null, metadata = null }) {
  try {
    const db = getDb();
    const ip = req ? getClientIp(req) : null;
    const ua = req ? String(req.headers['user-agent'] || '').slice(0, 250) : null;
    const metaStr = metadata ? JSON.stringify(metadata).slice(0, 2000) : null;
    db.prepare(
      `INSERT INTO security_audit_logs (event_type, actor_user_id, target_type, target_id, ip_address, user_agent, metadata_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(eventType, actorUserId, targetType, targetId, ip, ua, metaStr, new Date().toISOString());
  } catch (err) {
    console.error('[AUDIT_LOG_ERROR]', err.message);
  }
}

export function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim().slice(0, 64);
  }
  return String(req.socket?.remoteAddress || req.ip || 'unknown').slice(0, 64);
}
