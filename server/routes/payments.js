import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import { z } from 'zod';
import { config } from '../config.js';
import { getDb } from '../db/database.js';
import { createRateLimiter, requireAuth, requireCsrf } from '../middleware/security.js';
import {
  detectSafeImageType,
  generatePaymentRef,
  resolveSafeUploadPath,
  sha256Hex,
  writeAuditLog,
} from '../services/security.js';
import {
  evaluateSlipOcr,
  formatPromptPayDisplay,
  parseSlipWithGemini,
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

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB strict ceiling
    files: 1,
  },
});

const slipSubmitLimiter = createRateLimiter({
  keyPrefix: 'slip-submit',
  windowMs: 15 * 60 * 1000,
  maxRequests: 15,
  message: 'Too many payment notification submissions. Please wait before trying again.',
});

const notifySchema = z.object({
  bankName: z.string().trim().min(2, 'Bank name is required').max(80),
  bankTransRef: z.string().trim().min(4, 'Transfer reference ID is required').max(80),
  transferAmount: z.coerce.number().min(config.courseFeeThb, `Transfer amount must be at least ${config.courseFeeThb} THB`).max(100000),
  transferDatetime: z.string().trim().min(5, 'Transfer date and time is required').max(60),
  senderName: z.string().trim().min(2, 'Sender account name is required').max(120),
  noteFromLearner: z.string().trim().max(240).optional().default(''),
});

function getOrCreatePayment(db, userId) {
  let row = db.prepare('SELECT * FROM payments WHERE user_id = ?').get(userId);
  if (!row) {
    const nowIso = new Date().toISOString();
    const id = crypto.randomUUID();
    const ref = generatePaymentRef();
    db.prepare(
      `INSERT INTO payments (id, user_id, payment_ref, amount_thb, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'UNPAID', ?, ?)`
    ).run(id, userId, ref, config.courseFeeThb, nowIso, nowIso);
    row = db.prepare('SELECT * FROM payments WHERE id = ?').get(id);
  }
  return row;
}

router.get('/me', requireAuth, (req, res) => {
  const db = getDb();
  const payment = getOrCreatePayment(db, req.user.id);

  return res.json({
    payment: {
      id: payment.id,
      paymentRef: payment.payment_ref,
      amountThb: payment.amount_thb,
      status: payment.status,
      bankName: payment.bank_name,
      bankTransRef: payment.bank_trans_ref,
      transferAmount: payment.transfer_amount,
      transferDatetime: payment.transfer_datetime,
      senderName: payment.sender_name,
      hasSlipImage: Boolean(payment.slip_file_name),
      ocr: safeParseJson(payment.ocr_json),
      submittedAt: payment.submitted_at,
      verifiedAt: payment.verified_at,
      rejectionReason: payment.rejection_reason,
    },
    transferInstructions: {
      bankName: config.bank.bankName,
      accountName: config.bank.accountName,
      accountNumber: config.bank.accountNumber,
      promptPayId: config.bank.promptPayId || null,
      promptPayDisplay: config.bank.promptPayId ? formatPromptPayDisplay(config.bank.promptPayId) : null,
      amountThb: payment.amount_thb,
      paymentRef: payment.payment_ref,
      lineOaId: config.line.oaId,
      lineOaAddUrl: config.line.addUrl,
      lineQrPath: '/brand/line-oa-qr.png',
    },
  });
});

/**
 * Authenticated slip reader (Gemini Vision OCR) that extracts transfer details and checks
 * whether the slip receiver matches PromptPay 0614107730. NEVER modifies payment status.
 */
router.post(
  '/read-slip',
  requireAuth,
  requireCsrf,
  slipSubmitLimiter,
  upload.single('slipImage'),
  async (req, res) => {
    if (!req.file) {
      return res.status(422).json({
        error: { code: 'SLIP_FILE_REQUIRED', message: 'Please select a slip image to scan.' },
      });
    }

    const detected = detectSafeImageType(req.file.buffer);
    if (!detected) {
      return res.status(422).json({
        error: { code: 'INVALID_IMAGE_FILE', message: 'Slip file must be a valid JPEG, PNG, or WEBP image.' },
      });
    }

    const db = getDb();
    const payment = getOrCreatePayment(db, req.user.id);

    if (!config.geminiApiKey) {
      return res.json({
        ok: true,
        configured: false,
        ocr: null,
        message: 'Gemini OCR API key is not configured on the server. Please enter transfer details manually.',
      });
    }

    const rawOcr = await parseSlipWithGemini(req.file.buffer, detected.mime);
    const ocr = rawOcr ? evaluateSlipOcr(rawOcr, config.bank.promptPayId, payment.amount_thb) : null;

    writeAuditLog({
      eventType: 'PAYMENT_SLIP_OCR_SCANNED',
      actorUserId: req.user.id,
      targetType: 'payment',
      targetId: payment.id,
      req,
      metadata: {
        promptPayMatched: Boolean(ocr?.promptPayMatched),
        amountMatched: Boolean(ocr?.amountMatched),
        isSlip: Boolean(ocr?.isSlip),
      },
    });

    return res.json({
      ok: true,
      configured: true,
      ocr,
    });
  }
);

/**
 * Learner records transfer details & optional backup slip copy while sending slip to LINE OA.
 * NEVER auto-approves payment — sets status strictly to PENDING_VERIFICATION.
 */
router.post(
  '/notify-slip',
  requireAuth,
  requireCsrf,
  slipSubmitLimiter,
  upload.single('slipImage'),
  async (req, res) => {
    const parsed = notifySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(422).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Please provide valid bank transfer details.',
          details: parsed.error.flatten().fieldErrors,
        },
      });
    }

    const db = getDb();
    const payment = getOrCreatePayment(db, req.user.id);
    if (payment.status === 'VERIFIED') {
      return res.status(409).json({
        error: {
          code: 'ALREADY_VERIFIED',
          message: 'Your payment has already been verified.',
        },
      });
    }

    const data = parsed.data;
    const normalizedRef = data.bankTransRef.trim().toUpperCase();

    // Prevent replay of another user's bank transaction reference
    const dupTrans = db
      .prepare('SELECT id FROM payments WHERE bank_trans_ref = ? AND id != ?')
      .get(normalizedRef, payment.id);
    if (dupTrans) {
      writeAuditLog({
        eventType: 'PAYMENT_DUPLICATE_TRANS_REF',
        actorUserId: req.user.id,
        targetType: 'payment',
        targetId: payment.id,
        req,
      });
      return res.status(409).json({
        error: {
          code: 'DUPLICATE_TRANSACTION_REF',
          message: 'This bank transfer reference has already been submitted.',
        },
      });
    }

    let slipFileName = payment.slip_file_name;
    let slipMime = payment.slip_mime;
    let slipHash = payment.slip_sha256;
    let ocrJsonStr = payment.ocr_json || null;

    if (req.file) {
      const detected = detectSafeImageType(req.file.buffer);
      if (!detected) {
        return res.status(422).json({
          error: {
            code: 'INVALID_IMAGE_FILE',
            message: 'Slip file must be a valid JPEG, PNG, or WEBP image.',
          },
        });
      }

      const fileHash = sha256Hex(req.file.buffer);
      const dupSlip = db
        .prepare('SELECT id FROM payments WHERE slip_sha256 = ? AND id != ?')
        .get(fileHash, payment.id);
      if (dupSlip) {
        writeAuditLog({
          eventType: 'PAYMENT_DUPLICATE_SLIP_HASH',
          actorUserId: req.user.id,
          targetType: 'payment',
          targetId: payment.id,
          req,
        });
        return res.status(409).json({
          error: {
            code: 'DUPLICATE_SLIP_IMAGE',
            message: 'This transfer slip image has already been used for another enrollment.',
          },
        });
      }

      fs.mkdirSync(config.uploadsDir, { recursive: true });
      const uuidName = `${crypto.randomUUID()}${detected.ext}`;
      const targetPath = path.join(config.uploadsDir, uuidName);
      fs.writeFileSync(targetPath, req.file.buffer, { mode: 0o600 });

      // Remove old slip if learner is resubmitting after rejection
      if (payment.slip_file_name) {
        const oldPath = resolveSafeUploadPath(payment.slip_file_name);
        if (oldPath) {
          try {
            fs.unlinkSync(oldPath);
          } catch {
            // ignore cleanup failure
          }
        }
      }

      slipFileName = uuidName;
      slipMime = detected.mime;
      slipHash = fileHash;

      if (config.geminiApiKey) {
        const rawOcr = await parseSlipWithGemini(req.file.buffer, detected.mime);
        if (rawOcr) {
          ocrJsonStr = JSON.stringify(
            evaluateSlipOcr(rawOcr, config.bank.promptPayId, payment.amount_thb)
          );
        }
      }
    }

    const nowIso = new Date().toISOString();
    db.prepare(
      `UPDATE payments
       SET status = 'PENDING_VERIFICATION',
           bank_name = ?,
           bank_trans_ref = ?,
           transfer_amount = ?,
           transfer_datetime = ?,
           sender_name = ?,
           note_from_learner = ?,
           slip_file_name = ?,
           slip_mime = ?,
           slip_sha256 = ?,
           ocr_json = ?,
           submitted_at = ?,
           rejection_reason = NULL,
           updated_at = ?
       WHERE id = ?`
    ).run(
      data.bankName,
      normalizedRef,
      data.transferAmount,
      data.transferDatetime,
      data.senderName,
      data.noteFromLearner,
      slipFileName,
      slipMime,
      slipHash,
      ocrJsonStr,
      nowIso,
      nowIso,
      payment.id
    );

    writeAuditLog({
      eventType: 'PAYMENT_SLIP_SUBMITTED',
      actorUserId: req.user.id,
      targetType: 'payment',
      targetId: payment.id,
      req,
      metadata: {
        paymentRef: payment.payment_ref,
        amount: data.transferAmount,
        hasImage: Boolean(req.file),
      },
    });

    return res.json({
      ok: true,
      status: 'PENDING_VERIFICATION',
      paymentRef: payment.payment_ref,
      submittedAt: nowIso,
    });
  }
);

/**
 * Authenticated, owner-or-admin-only slip image download.
 * Files live outside webroot and are never exposed as public URLs.
 */
router.get('/:paymentId/slip', requireAuth, (req, res) => {
  const db = getDb();
  const payment = db
    .prepare('SELECT id, user_id, slip_file_name, slip_mime FROM payments WHERE id = ?')
    .get(req.params.paymentId);

  if (!payment || !payment.slip_file_name) {
    return res.status(404).json({
      error: { code: 'SLIP_NOT_FOUND', message: 'Slip image not found.' },
    });
  }

  // Strict authorization (owner or admin only — blocks IDOR)
  if (payment.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({
      error: { code: 'FORBIDDEN', message: 'You are not authorized to view this slip.' },
    });
  }

  const safePath = resolveSafeUploadPath(payment.slip_file_name);
  if (!safePath) {
    return res.status(404).json({
      error: { code: 'SLIP_NOT_FOUND', message: 'Slip image file is unavailable.' },
    });
  }

  res.setHeader('Content-Type', payment.slip_mime || 'application/octet-stream');
  res.setHeader('Content-Disposition', 'inline');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'private, no-store');
  return res.sendFile(safePath);
});

export default router;
