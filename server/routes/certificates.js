import express from 'express';
import crypto from 'node:crypto';
import { config } from '../config.js';
import { getDb } from '../db/database.js';
import { createRateLimiter, requireAuth } from '../middleware/security.js';
import {
  generateCertCode,
  signCertificatePayload,
  verifyCertificateSignature,
  writeAuditLog,
} from '../services/security.js';
import { renderCertificatePdfBuffer } from '../services/certificateService.js';

const router = express.Router();

const verifyLimiter = createRateLimiter({
  keyPrefix: 'cert-verify',
  windowMs: 5 * 60 * 1000,
  maxRequests: 60,
  message: 'Too many verification requests. Please wait a moment.',
});

const downloadLimiter = createRateLimiter({
  keyPrefix: 'cert-download',
  windowMs: 10 * 60 * 1000,
  maxRequests: 15,
  message: 'Too many certificate download requests. Please wait a few minutes.',
});

/**
 * Enforce strict dual server-side gate:
 *   1. Learner MUST have passed the exam with score_percent >= 85%
 *   2. Learner's bank transfer payment MUST have status === 'VERIFIED'
 * Returns the issued certificate record (creating it idempotently on first eligible request).
 */
function ensureEligibleCertificate(db, user) {
  const bestPassedAttempt = db
    .prepare(
      `SELECT id, score_percent, submitted_at
       FROM exam_attempts
       WHERE user_id = ? AND status = 'SUBMITTED' AND passed = 1 AND score_percent >= ?
       ORDER BY score_percent DESC, submitted_at DESC
       LIMIT 1`
    )
    .get(user.id, config.passingScorePercent);

  if (!bestPassedAttempt) {
    return {
      ok: false,
      statusCode: 403,
      code: 'EXAM_NOT_PASSED',
      message: `A minimum assessment score of ${config.passingScorePercent}% is required before a certificate can be issued.`,
    };
  }

  const payment = db
    .prepare('SELECT id, status, verified_at FROM payments WHERE user_id = ?')
    .get(user.id);

  if (!payment || payment.status !== 'VERIFIED') {
    return {
      ok: false,
      statusCode: 403,
      code: 'PAYMENT_REQUIRED',
      message:
        'Bank transfer payment verification via R&B Transolution LINE OA is required before downloading your certificate.',
    };
  }

  let cert = db.prepare('SELECT * FROM certificates WHERE user_id = ?').get(user.id);
  if (cert) {
    if (cert.status !== 'ACTIVE') {
      return {
        ok: false,
        statusCode: 403,
        code: 'CERTIFICATE_REVOKED',
        message: 'This certificate has been revoked by the administrator.',
      };
    }
    return { ok: true, cert };
  }

  const id = crypto.randomUUID();
  const certCode = generateCertCode();
  const issuedAt = new Date().toISOString();
  const hmacSignature = signCertificatePayload({
    certCode,
    userId: user.id,
    recipientNameEn: user.fullNameEn,
    scorePercent: bestPassedAttempt.score_percent,
    issuedAt,
  });

  db.prepare(
    `INSERT INTO certificates (
       id, cert_code, user_id, exam_attempt_id, payment_id,
       recipient_name_th, recipient_name_en, organization,
       score_percent, issued_at, hmac_signature, status
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE')`
  ).run(
    id,
    certCode,
    user.id,
    bestPassedAttempt.id,
    payment.id,
    user.fullNameTh,
    user.fullNameEn,
    user.organization || '',
    bestPassedAttempt.score_percent,
    issuedAt,
    hmacSignature
  );

  cert = db.prepare('SELECT * FROM certificates WHERE id = ?').get(id);
  return { ok: true, cert, newlyIssued: true };
}

router.get('/me', requireAuth, (req, res) => {
  const db = getDb();
  const result = ensureEligibleCertificate(db, req.user);

  if (!result.ok) {
    return res.status(result.statusCode).json({
      error: {
        code: result.code,
        message: result.message,
      },
    });
  }

  if (result.newlyIssued) {
    writeAuditLog({
      eventType: 'CERTIFICATE_ISSUED',
      actorUserId: req.user.id,
      targetType: 'certificate',
      targetId: result.cert.cert_code,
      req,
      metadata: { scorePercent: result.cert.score_percent },
    });
  }

  return res.json({
    certificate: {
      certCode: result.cert.cert_code,
      recipientNameTh: result.cert.recipient_name_th,
      recipientNameEn: result.cert.recipient_name_en,
      organization: result.cert.organization,
      scorePercent: result.cert.score_percent,
      issuedAt: result.cert.issued_at,
      status: result.cert.status,
      sealPreview: result.cert.hmac_signature.slice(0, 16).toUpperCase(),
      verifyUrl: `${config.publicBaseUrl}/verify/${result.cert.cert_code}`,
    },
  });
});

/**
 * Strictly gated server-side PDF certificate download.
 * Never exposes printable certificate HTML before both 85% score AND verified bank transfer.
 */
router.get('/download', requireAuth, downloadLimiter, async (req, res) => {
  const db = getDb();
  const result = ensureEligibleCertificate(db, req.user);

  if (!result.ok) {
    writeAuditLog({
      eventType: 'CERTIFICATE_DOWNLOAD_BLOCKED',
      actorUserId: req.user.id,
      req,
      metadata: { reason: result.code },
    });
    return res.status(result.statusCode).json({
      error: {
        code: result.code,
        message: result.message,
      },
    });
  }

  const lang = ['bilingual', 'th', 'en'].includes(req.query.lang) ? req.query.lang : 'bilingual';

  try {
    const pdfBuffer = await renderCertificatePdfBuffer(result.cert, lang);

    writeAuditLog({
      eventType: 'CERTIFICATE_DOWNLOADED',
      actorUserId: req.user.id,
      targetType: 'certificate',
      targetId: result.cert.cert_code,
      req,
      metadata: { lang },
    });

    const safeFileName = `RNB_Food_Handler_Certificate_${result.cert.cert_code}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFileName}"`);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'private, no-store');
    return res.send(pdfBuffer);
  } catch (err) {
    console.error('[CERT_PDF_ERROR]', err.message);
    return res.status(500).json({
      error: {
        code: 'PDF_GENERATION_FAILED',
        message: 'Unable to generate certificate PDF right now. Please contact support.',
      },
    });
  }
});

/**
 * Public credential verification endpoint (scanned from QR code on the certificate).
 * Never exposes private learner PII (email, phone, internal user ID).
 */
router.get('/verify/:certCode', verifyLimiter, (req, res) => {
  const code = String(req.params.certCode || '').trim().toUpperCase();
  if (!/^RNB-FH-\d{4}-[A-Z0-9]{8}$/.test(code)) {
    return res.status(404).json({
      valid: false,
      code: 'INVALID_FORMAT',
      message: 'Certificate number format is invalid.',
    });
  }

  const db = getDb();
  const cert = db.prepare('SELECT * FROM certificates WHERE cert_code = ?').get(code);
  if (!cert) {
    return res.status(404).json({
      valid: false,
      code: 'NOT_FOUND',
      message: 'Certificate number was not found in the R&B Transolution registry.',
    });
  }

  const signatureValid = verifyCertificateSignature(cert);
  const isValid = cert.status === 'ACTIVE' && signatureValid;

  return res.json({
    valid: isValid,
    status: cert.status,
    signatureValid,
    certificate: {
      certCode: cert.cert_code,
      courseTitleTh: 'หลักสูตรผู้สัมผัสอาหารออนไลน์ (Food Handler Program)',
      courseTitleEn: 'Online Food Handler Training Program',
      provider: 'R&B Transolution',
      recipientNameTh: cert.recipient_name_th,
      recipientNameEn: cert.recipient_name_en,
      organization: cert.organization,
      scorePercent: cert.score_percent,
      passingThreshold: config.passingScorePercent,
      issuedAt: cert.issued_at,
      revokedAt: cert.revoked_at || null,
    },
  });
});

export default router;
