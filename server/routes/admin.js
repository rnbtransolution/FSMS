import fs from 'node:fs';
import express from 'express';
import { z } from 'zod';
import { config } from '../config.js';
import { getDb } from '../db/database.js';
import { requireAdmin, requireCsrf } from '../middleware/security.js';
import {
  hashPassword,
  resolveSafeUploadPath,
  sha256Hex,
  signCertificatePayload,
  writeAuditLog,
} from '../services/security.js';
import { CURRICULUM_MODULES } from '../data/curriculum.js';
import {
  buildRnbStatusFlex,
  evaluateSlipOcr,
  parseSlipWithGemini,
  sendLineNotification,
} from '../services/lineService.js';

const router = express.Router();

function safeParseJson(str) {
  if (!str) return null;
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
}

router.use(requireAdmin);

router.get('/overview', (_req, res) => {
  const db = getDb();
  const totalLearners = db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'learner'").get().c;
  const passedLearners = db
    .prepare('SELECT COUNT(DISTINCT user_id) AS c FROM exam_attempts WHERE passed = 1')
    .get().c;
  const pendingPayments = db
    .prepare("SELECT COUNT(*) AS c FROM payments WHERE status = 'PENDING_VERIFICATION'")
    .get().c;
  const verifiedPayments = db
    .prepare("SELECT COUNT(*) AS c FROM payments WHERE status = 'VERIFIED'")
    .get().c;
  const activeCertificates = db
    .prepare("SELECT COUNT(*) AS c FROM certificates WHERE status = 'ACTIVE'")
    .get().c;

  return res.json({
    metrics: {
      totalLearners,
      passedLearners,
      pendingPayments,
      verifiedPayments,
      activeCertificates,
    },
  });
});

router.get('/payments', (req, res) => {
  const db = getDb();
  const page = Math.max(1, Number(req.query.page || 1));
  const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize || 20)));
  const offset = (page - 1) * pageSize;
  const statusFilter = ['UNPAID', 'PENDING_VERIFICATION', 'VERIFIED', 'REJECTED'].includes(req.query.status)
    ? req.query.status
    : null;
  const search = String(req.query.search || '').trim();

  const whereClauses = [];
  const params = [];
  if (statusFilter) {
    whereClauses.push('p.status = ?');
    params.push(statusFilter);
  }
  if (search) {
    whereClauses.push('(p.payment_ref LIKE ? OR u.full_name_th LIKE ? OR u.full_name_en LIKE ? OR u.email LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like, like);
  }
  const whereSql = whereClauses.length ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const totalItems = db
    .prepare(`SELECT COUNT(*) AS c FROM payments p JOIN users u ON u.id = p.user_id ${whereSql}`)
    .get(...params).c;

  const rows = db
    .prepare(
      `SELECT p.id, p.user_id, p.payment_ref, p.amount_thb, p.status, p.slip_file_name,
              p.bank_name, p.bank_trans_ref, p.transfer_amount, p.transfer_datetime,
              p.sender_name, p.note_from_learner, p.ocr_json, p.line_user_id, p.line_display_name,
              p.submitted_at, p.verified_at, p.rejection_reason, p.updated_at,
              u.full_name_th, u.full_name_en, u.email, u.organization, u.phone,
              (SELECT MAX(score_percent) FROM exam_attempts ea WHERE ea.user_id = u.id AND ea.status = 'SUBMITTED') AS best_score,
              (SELECT COUNT(*) FROM exam_attempts ea WHERE ea.user_id = u.id AND ea.passed = 1) AS passed_count,
              (SELECT cert_code FROM certificates c WHERE c.user_id = u.id) AS cert_code
       FROM payments p
       JOIN users u ON u.id = p.user_id
       ${whereSql}
       ORDER BY
         CASE p.status WHEN 'PENDING_VERIFICATION' THEN 0 WHEN 'UNPAID' THEN 1 WHEN 'REJECTED' THEN 2 ELSE 3 END,
         p.updated_at DESC
       LIMIT ? OFFSET ?`
    )
    .all(...params, pageSize, offset);

  return res.json({
    data: rows.map((r) => ({
      id: r.id,
      userId: r.user_id,
      paymentRef: r.payment_ref,
      amountThb: r.amount_thb,
      status: r.status,
      hasSlipImage: Boolean(r.slip_file_name),
      slipUrl: r.slip_file_name ? `/api/payments/${r.id}/slip` : null,
      bankName: r.bank_name,
      bankTransRef: r.bank_trans_ref,
      transferAmount: r.transfer_amount,
      transferDatetime: r.transfer_datetime,
      senderName: r.sender_name,
      noteFromLearner: r.note_from_learner,
      ocr: safeParseJson(r.ocr_json),
      lineDisplayName: r.line_display_name,
      hasLineLinked: Boolean(r.line_user_id),
      submittedAt: r.submitted_at,
      verifiedAt: r.verified_at,
      rejectionReason: r.rejection_reason,
      learner: {
        fullNameTh: r.full_name_th,
        fullNameEn: r.full_name_en,
        email: r.email,
        organization: r.organization,
        phone: r.phone,
        bestScore: r.best_score,
        examPassed: (r.passed_count || 0) > 0,
        certCode: r.cert_code,
      },
    })),
    pagination: {
      page,
      pageSize,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
    },
  });
});

const verifyBodySchema = z.object({
  bankTransRef: z.string().trim().max(80).optional(),
  transferAmount: z.coerce.number().min(0).max(100000).optional(),
  bankName: z.string().trim().max(80).optional(),
});

router.post('/payments/:paymentId/verify', requireCsrf, async (req, res) => {
  const parsed = verifyBodySchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(422).json({
      error: { code: 'VALIDATION_ERROR', message: 'Invalid verification details.' },
    });
  }

  const db = getDb();
  const idemKey = String(req.headers['idempotency-key'] || '').trim();
  const reqHash = sha256Hex(JSON.stringify({ paymentId: req.params.paymentId, body: parsed.data }));

  if (idemKey) {
    const existingIdem = db
      .prepare('SELECT request_hash, state, status_code, response_json FROM idempotency_keys WHERE idem_key = ?')
      .get(idemKey);
    if (existingIdem) {
      if (existingIdem.request_hash !== reqHash) {
        return res.status(422).json({
          error: { code: 'IDEMPOTENCY_CONFLICT', message: 'Idempotency-Key reused with different payload.' },
        });
      }
      if (existingIdem.state === 'in_progress') {
        return res.status(409).json({
          error: { code: 'IN_FLIGHT', message: 'Verification request is already being processed.' },
        });
      }
      return res.status(existingIdem.status_code || 200).json(JSON.parse(existingIdem.response_json));
    }
    try {
      db.prepare(
        `INSERT INTO idempotency_keys (idem_key, actor_id, request_hash, state, created_at)
         VALUES (?, ?, ?, 'in_progress', ?)`
      ).run(idemKey, req.user.id, reqHash, new Date().toISOString());
    } catch {
      return res.status(409).json({
        error: { code: 'IN_FLIGHT', message: 'Duplicate verification request in progress.' },
      });
    }
  }

  const payment = db
    .prepare(
      `SELECT p.*, u.full_name_th, u.full_name_en
       FROM payments p JOIN users u ON u.id = p.user_id
       WHERE p.id = ?`
    )
    .get(req.params.paymentId);

  if (!payment) {
    return res.status(404).json({
      error: { code: 'PAYMENT_NOT_FOUND', message: 'Payment record not found.' },
    });
  }

  const nowIso = new Date().toISOString();
  const data = parsed.data;
  const transRef = data.bankTransRef ? data.bankTransRef.toUpperCase() : payment.bank_trans_ref;

  if (transRef) {
    const dup = db
      .prepare('SELECT id FROM payments WHERE bank_trans_ref = ? AND id != ?')
      .get(transRef, payment.id);
    if (dup) {
      return res.status(409).json({
        error: { code: 'DUPLICATE_TRANSACTION_REF', message: 'This bank transaction reference is already assigned to another learner.' },
      });
    }
  }

  db.prepare(
    `UPDATE payments
     SET status = 'VERIFIED',
         bank_name = COALESCE(?, bank_name),
         bank_trans_ref = COALESCE(?, bank_trans_ref),
         transfer_amount = COALESCE(?, transfer_amount, amount_thb),
         verified_by = ?,
         verified_at = ?,
         rejection_reason = NULL,
         updated_at = ?
     WHERE id = ?`
  ).run(
    data.bankName || null,
    transRef || null,
    data.transferAmount ?? null,
    req.user.id,
    nowIso,
    nowIso,
    payment.id
  );

  writeAuditLog({
    eventType: 'ADMIN_PAYMENT_VERIFIED',
    actorUserId: req.user.id,
    targetType: 'payment',
    targetId: payment.id,
    req,
    metadata: { paymentRef: payment.payment_ref, learnerUserId: payment.user_id },
  });

  // Notify learner on LINE OA if linked (non-blocking)
  if (payment.line_user_id) {
    const flex = buildRnbStatusFlex({
      title: 'ยืนยันการชำระเงินเรียบร้อยแล้ว',
      badge: 'อนุมัติแล้ว — สามารถดาวน์โหลดใบประกาศนียบัตรได้ทันที',
      statusColor: '#01687B',
      rows: [
        { label: 'รหัสอ้างอิง', value: payment.payment_ref },
        { label: 'ผู้เรียน', value: payment.full_name_th },
        { label: 'ยอดชำระ', value: `${payment.amount_thb.toLocaleString('th-TH')} บาท` },
      ],
      footerNote: 'เข้าสู่ระบบ Food Handler Program (R&B Transolution) เพื่อดาวน์โหลดไฟล์ PDF ใบประกาศนียบัตร',
    });
    sendLineNotification({ lineUserId: payment.line_user_id, messages: [flex] }).catch(() => {});
  }

  const responsePayload = {
    ok: true,
    paymentId: payment.id,
    status: 'VERIFIED',
    verifiedAt: nowIso,
  };

  if (idemKey) {
    db.prepare(
      `UPDATE idempotency_keys SET state = 'succeeded', status_code = 200, response_json = ? WHERE idem_key = ?`
    ).run(JSON.stringify(responsePayload), idemKey);
  }

  return res.json(responsePayload);
});

const rejectSchema = z.object({
  reason: z.string().trim().min(4, 'Rejection reason is required').max(300),
});

router.post('/payments/:paymentId/reject', requireCsrf, async (req, res) => {
  const parsed = rejectSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({
      error: { code: 'VALIDATION_ERROR', message: 'Please provide a clear rejection reason.' },
    });
  }

  const db = getDb();
  const payment = db
    .prepare(
      `SELECT p.*, u.full_name_th FROM payments p JOIN users u ON u.id = p.user_id WHERE p.id = ?`
    )
    .get(req.params.paymentId);

  if (!payment) {
    return res.status(404).json({
      error: { code: 'PAYMENT_NOT_FOUND', message: 'Payment record not found.' },
    });
  }

  if (payment.status === 'VERIFIED') {
    return res.status(409).json({
      error: { code: 'ALREADY_VERIFIED', message: 'Verified payments cannot be rejected.' },
    });
  }

  const nowIso = new Date().toISOString();
  db.prepare(
    `UPDATE payments
     SET status = 'REJECTED',
         rejection_reason = ?,
         bank_trans_ref = NULL,
         slip_sha256 = NULL,
         verified_by = ?,
         updated_at = ?
     WHERE id = ?`
  ).run(parsed.data.reason, req.user.id, nowIso, payment.id);

  writeAuditLog({
    eventType: 'ADMIN_PAYMENT_REJECTED',
    actorUserId: req.user.id,
    targetType: 'payment',
    targetId: payment.id,
    req,
    metadata: { paymentRef: payment.payment_ref, reason: parsed.data.reason },
  });

  if (payment.line_user_id) {
    const flex = buildRnbStatusFlex({
      title: 'แจ้งผลการตรวจสอบสลิปโอนเงิน',
      badge: 'ไม่สามารถยืนยันสลิปได้ — กรุณาส่งสลิปใหม่',
      statusColor: '#C85A32',
      rows: [
        { label: 'รหัสอ้างอิง', value: payment.payment_ref },
        { label: 'ผู้เรียน', value: payment.full_name_th },
        { label: 'หมายเหตุ', value: parsed.data.reason },
      ],
      footerNote: 'กรุณาตรวจสอบยอดโอนและส่งภาพสลิปที่ชัดเจนทางแชตนี้ หรือติดต่อ R&B Transolution',
    });
    sendLineNotification({ lineUserId: payment.line_user_id, messages: [flex] }).catch(() => {});
  }

  return res.json({ ok: true, paymentId: payment.id, status: 'REJECTED' });
});

router.post('/payments/:paymentId/rescan-slip', requireCsrf, async (req, res) => {
  const db = getDb();
  const payment = db
    .prepare('SELECT id, payment_ref, amount_thb, slip_file_name, slip_mime FROM payments WHERE id = ?')
    .get(req.params.paymentId);

  if (!payment || !payment.slip_file_name) {
    return res.status(404).json({
      error: { code: 'SLIP_NOT_FOUND', message: 'Slip image not found for this payment.' },
    });
  }

  if (!config.geminiApiKey) {
    return res.json({
      ok: true,
      configured: false,
      ocr: null,
      message: 'GEMINI_API_KEY is not configured on the server.',
    });
  }

  const safePath = resolveSafeUploadPath(payment.slip_file_name);
  if (!safePath) {
    return res.status(404).json({
      error: { code: 'SLIP_NOT_FOUND', message: 'Slip image file is unavailable.' },
    });
  }

  const buffer = fs.readFileSync(safePath);
  const rawOcr = await parseSlipWithGemini(buffer, payment.slip_mime || 'image/jpeg');
  if (!rawOcr) {
    return res.status(502).json({
      error: { code: 'OCR_FAILED', message: 'Unable to read slip with Gemini Vision OCR.' },
    });
  }

  const evaluated = evaluateSlipOcr(rawOcr, config.bank.promptPayId, payment.amount_thb);
  const nowIso = new Date().toISOString();
  db.prepare('UPDATE payments SET ocr_json = ?, updated_at = ? WHERE id = ?').run(
    JSON.stringify(evaluated),
    nowIso,
    payment.id
  );

  writeAuditLog({
    eventType: 'ADMIN_SLIP_OCR_RESCANNED',
    actorUserId: req.user.id,
    targetType: 'payment',
    targetId: payment.id,
    req,
    metadata: {
      paymentRef: payment.payment_ref,
      promptPayMatched: evaluated.promptPayMatched,
      amountMatched: evaluated.amountMatched,
    },
  });

  return res.json({ ok: true, configured: true, ocr: evaluated });
});

router.get('/certificates', (req, res) => {
  const db = getDb();
  const page = Math.max(1, Number(req.query.page || 1));
  const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize || 20)));
  const offset = (page - 1) * pageSize;

  const totalItems = db.prepare('SELECT COUNT(*) AS c FROM certificates').get().c;
  const rows = db
    .prepare(
      `SELECT c.cert_code, c.recipient_name_th, c.recipient_name_en, c.organization,
              c.score_percent, c.issued_at, c.status, c.revoked_at, c.revoke_reason,
              u.email
       FROM certificates c
       JOIN users u ON u.id = c.user_id
       ORDER BY c.issued_at DESC
       LIMIT ? OFFSET ?`
    )
    .all(pageSize, offset);

  return res.json({
    data: rows,
    pagination: {
      page,
      pageSize,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
    },
  });
});

const revokeSchema = z.object({
  reason: z.string().trim().min(4).max(300),
});

router.post('/certificates/:certCode/revoke', requireCsrf, (req, res) => {
  const parsed = revokeSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({
      error: { code: 'VALIDATION_ERROR', message: 'Revocation reason is required.' },
    });
  }

  const db = getDb();
  const cert = db
    .prepare('SELECT id, cert_code, status FROM certificates WHERE cert_code = ?')
    .get(req.params.certCode);

  if (!cert) {
    return res.status(404).json({
      error: { code: 'CERTIFICATE_NOT_FOUND', message: 'Certificate not found.' },
    });
  }

  const nowIso = new Date().toISOString();
  db.prepare(
    `UPDATE certificates SET status = 'REVOKED', revoked_at = ?, revoke_reason = ? WHERE id = ?`
  ).run(nowIso, parsed.data.reason, cert.id);

  writeAuditLog({
    eventType: 'ADMIN_CERTIFICATE_REVOKED',
    actorUserId: req.user.id,
    targetType: 'certificate',
    targetId: cert.cert_code,
    req,
    metadata: { reason: parsed.data.reason },
  });

  return res.json({ ok: true, certCode: cert.cert_code, status: 'REVOKED' });
});

router.get('/audit-logs', (req, res) => {
  const db = getDb();
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 50)));
  const rows = db
    .prepare(
      `SELECT id, event_type, actor_user_id, target_type, target_id, ip_address, metadata_json, created_at
       FROM security_audit_logs
       ORDER BY id DESC
       LIMIT ?`
    )
    .all(limit);
  return res.json({ data: rows });
});

const adminUpdateUserSchema = z.object({
  fullNameTh: z.string().trim().min(2, 'Thai full name is required').max(120),
  fullNameEn: z
    .string()
    .trim()
    .min(2, 'English full name is required')
    .max(120)
    .regex(/^[A-Za-z.\-'\s]+$/, 'English full name must use Latin letters'),
  email: z.string().trim().email('Invalid email address').max(160).transform((v) => v.toLowerCase()),
  phone: z
    .string()
    .trim()
    .min(9, 'Phone number must be 9–20 characters')
    .max(20)
    .regex(/^[0-9+\-\s()]+$/, 'Invalid phone format'),
  organization: z.string().trim().min(1, 'Workplace or restaurant name is required').max(140),
  businessType: z.enum(['restaurant', 'cafe', 'hotel', 'catering', 'bakery', 'other']).default('restaurant'),
  unlockAccount: z.boolean().optional().default(false),
  newPassword: z.string().max(128).optional().default(''),
});

function isStrongPassword(pw) {
  return (
    typeof pw === 'string' &&
    pw.length >= 10 &&
    pw.length <= 128 &&
    /[A-Z]/.test(pw) &&
    /[a-z]/.test(pw) &&
    /[0-9]/.test(pw) &&
    /[^A-Za-z0-9]/.test(pw)
  );
}

router.get('/users', (req, res) => {
  const db = getDb();
  const page = Math.max(1, Number(req.query.page || 1));
  const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize || 30)));
  const offset = (page - 1) * pageSize;
  const search = String(req.query.search || '').trim();

  const whereClauses = ["u.role = 'learner'"];
  const params = [];
  if (search) {
    whereClauses.push(
      '(u.full_name_th LIKE ? OR u.full_name_en LIKE ? OR u.email LIKE ? OR u.organization LIKE ? OR u.phone LIKE ? OR p.payment_ref LIKE ?)'
    );
    const like = `%${search}%`;
    params.push(like, like, like, like, like, like);
  }
  const whereSql = `WHERE ${whereClauses.join(' AND ')}`;

  const totalItems = db
    .prepare(`SELECT COUNT(*) AS c FROM users u LEFT JOIN payments p ON p.user_id = u.id ${whereSql}`)
    .get(...params).c;

  const rows = db
    .prepare(
      `SELECT u.id, u.email, u.role, u.full_name_th, u.full_name_en, u.phone,
              u.organization, u.business_type, u.failed_login_attempts, u.locked_until,
              u.last_login_at, u.created_at, u.updated_at,
              p.payment_ref, p.status AS payment_status,
              c.cert_code, c.status AS cert_status,
              (SELECT COUNT(*) FROM module_progress mp
               WHERE mp.user_id = u.id AND mp.knowledge_check_passed = 1 AND mp.time_spent_seconds >= ?) AS completed_modules,
              (SELECT MAX(score_percent) FROM exam_attempts ea
               WHERE ea.user_id = u.id AND ea.status = 'SUBMITTED') AS best_score,
              (SELECT COUNT(*) FROM exam_attempts ea
               WHERE ea.user_id = u.id AND ea.passed = 1) AS passed_count
       FROM users u
       LEFT JOIN payments p ON p.user_id = u.id
       LEFT JOIN certificates c ON c.user_id = u.id
       ${whereSql}
       ORDER BY u.created_at DESC
       LIMIT ? OFFSET ?`
    )
    .all(config.moduleMinStudySeconds, ...params, pageSize, offset);

  const nowMs = Date.now();
  return res.json({
    data: rows.map((r) => {
      const isLocked = Boolean(r.locked_until && new Date(r.locked_until).getTime() > nowMs);
      return {
        id: r.id,
        email: r.email,
        role: r.role,
        fullNameTh: r.full_name_th,
        fullNameEn: r.full_name_en,
        phone: r.phone || '',
        organization: r.organization || '',
        businessType: r.business_type || 'restaurant',
        failedLoginAttempts: Number(r.failed_login_attempts || 0),
        lockedUntil: r.locked_until || null,
        isLocked,
        lastLoginAt: r.last_login_at || null,
        createdAt: r.created_at,
        paymentRef: r.payment_ref || null,
        paymentStatus: r.payment_status || 'UNPAID',
        completedModules: Number(r.completed_modules || 0),
        totalModules: CURRICULUM_MODULES.length,
        bestScore: r.best_score ?? null,
        examPassed: (r.passed_count || 0) > 0,
        certCode: r.cert_code || null,
        certStatus: r.cert_status || null,
      };
    }),
    pagination: {
      page,
      pageSize,
      totalItems,
      totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
    },
  });
});

router.patch('/users/:userId', requireCsrf, (req, res) => {
  const parsed = adminUpdateUserSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(422).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Please review the highlighted learner profile fields.',
        details: parsed.error.flatten().fieldErrors,
      },
    });
  }

  const data = parsed.data;
  const trimmedNewPassword = String(data.newPassword || '').trim();
  if (trimmedNewPassword && !isStrongPassword(trimmedNewPassword)) {
    return res.status(422).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'New password must be 10+ chars with uppercase, lowercase, number, and symbol.',
      },
    });
  }

  const db = getDb();
  const targetUser = db
    .prepare('SELECT * FROM users WHERE id = ?')
    .get(req.params.userId);

  if (!targetUser) {
    return res.status(404).json({
      error: { code: 'USER_NOT_FOUND', message: 'Learner account not found.' },
    });
  }

  if (targetUser.role === 'admin') {
    return res.status(403).json({
      error: { code: 'FORBIDDEN', message: 'Administrator accounts cannot be modified from this endpoint.' },
    });
  }

  if (data.email !== String(targetUser.email || '').toLowerCase()) {
    const emailDup = db
      .prepare('SELECT id FROM users WHERE email = ? AND id != ?')
      .get(data.email, targetUser.id);
    if (emailDup) {
      return res.status(409).json({
        error: { code: 'EMAIL_EXISTS', message: 'Another account already uses this email address.' },
      });
    }
  }

  const changedFields = [];
  if (data.fullNameTh !== targetUser.full_name_th) changedFields.push('fullNameTh');
  if (data.fullNameEn !== targetUser.full_name_en) changedFields.push('fullNameEn');
  if (data.email !== String(targetUser.email || '').toLowerCase()) changedFields.push('email');
  if (data.phone !== (targetUser.phone || '')) changedFields.push('phone');
  if (data.organization !== (targetUser.organization || '')) changedFields.push('organization');
  if (data.businessType !== (targetUser.business_type || 'restaurant')) changedFields.push('businessType');

  const nowIso = new Date().toISOString();
  let passwordReset = false;

  if (trimmedNewPassword) {
    const { hash, salt } = hashPassword(trimmedNewPassword);
    db.prepare(
      `UPDATE users
       SET email = ?, full_name_th = ?, full_name_en = ?, phone = ?, organization = ?, business_type = ?,
           password_hash = ?, password_salt = ?, failed_login_attempts = 0, locked_until = NULL, updated_at = ?
       WHERE id = ?`
    ).run(
      data.email,
      data.fullNameTh,
      data.fullNameEn,
      data.phone,
      data.organization,
      data.businessType,
      hash,
      salt,
      nowIso,
      targetUser.id
    );
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(targetUser.id);
    passwordReset = true;
    changedFields.push('passwordReset');
  } else {
    db.prepare(
      `UPDATE users
       SET email = ?, full_name_th = ?, full_name_en = ?, phone = ?, organization = ?, business_type = ?,
           failed_login_attempts = CASE WHEN ? = 1 THEN 0 ELSE failed_login_attempts END,
           locked_until = CASE WHEN ? = 1 THEN NULL ELSE locked_until END,
           updated_at = ?
       WHERE id = ?`
    ).run(
      data.email,
      data.fullNameTh,
      data.fullNameEn,
      data.phone,
      data.organization,
      data.businessType,
      data.unlockAccount ? 1 : 0,
      data.unlockAccount ? 1 : 0,
      nowIso,
      targetUser.id
    );
    if (data.unlockAccount) changedFields.push('unlockAccount');
  }

  let certificateResigned = false;
  const activeCert = db
    .prepare("SELECT * FROM certificates WHERE user_id = ? AND status = 'ACTIVE'")
    .get(targetUser.id);

  if (
    activeCert &&
    (activeCert.recipient_name_th !== data.fullNameTh ||
      activeCert.recipient_name_en !== data.fullNameEn ||
      (activeCert.organization || '') !== data.organization)
  ) {
    const newHmac = signCertificatePayload({
      certCode: activeCert.cert_code,
      userId: targetUser.id,
      recipientNameEn: data.fullNameEn,
      scorePercent: activeCert.score_percent,
      issuedAt: activeCert.issued_at,
    });
    db.prepare(
      `UPDATE certificates
       SET recipient_name_th = ?, recipient_name_en = ?, organization = ?, hmac_signature = ?
       WHERE id = ?`
    ).run(data.fullNameTh, data.fullNameEn, data.organization, newHmac, activeCert.id);
    certificateResigned = true;
  }

  writeAuditLog({
    eventType: 'ADMIN_LEARNER_UPDATED',
    actorUserId: req.user.id,
    targetType: 'user',
    targetId: targetUser.id,
    req,
    metadata: {
      changedFields,
      certificateResigned,
      passwordReset,
    },
  });

  return res.json({
    ok: true,
    user: {
      id: targetUser.id,
      email: data.email,
      role: targetUser.role,
      fullNameTh: data.fullNameTh,
      fullNameEn: data.fullNameEn,
      phone: data.phone,
      organization: data.organization,
      businessType: data.businessType,
    },
    certificateResigned,
  });
});

export default router;
