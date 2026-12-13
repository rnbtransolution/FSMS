import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { config } from '../config.js';
import { getDb } from '../db/database.js';
import {
  detectSafeImageType,
  sha256Hex,
  timingSafeEqualString,
  verifyLineSignature,
  writeAuditLog,
} from '../services/security.js';
import {
  PAYMENT_REF_RE,
  buildRnbStatusFlex,
  downloadLineImageContent,
  evaluateSlipOcr,
  extractPaymentRefFromText,
  fetchLineDisplayName,
  matchesPromptPayAccount,
  parseSlipWithGemini,
  sendLineNotification,
} from '../services/lineService.js';

const router = express.Router();

/**
 * LINE Official Account Messaging API Webhook.
 * Strictly requires valid X-Line-Signature (HMAC-SHA256 over raw body).
 */
router.post('/line', express.raw({ type: 'application/json', limit: '1mb' }), async (req, res) => {
  const signature = req.headers['x-line-signature'];
  const rawBody = req.body;

  if (!config.line.channelSecret) {
    return res.status(503).json({
      error: { code: 'LINE_NOT_CONFIGURED', message: 'LINE webhook secret is not configured.' },
    });
  }

  if (!verifyLineSignature(rawBody, String(signature || ''))) {
    writeAuditLog({
      eventType: 'LINE_WEBHOOK_INVALID_SIGNATURE',
      req,
    });
    return res.status(401).json({
      error: { code: 'INVALID_SIGNATURE', message: 'Invalid LINE webhook signature.' },
    });
  }

  let payload;
  try {
    payload = JSON.parse(rawBody.toString('utf8'));
  } catch {
    return res.status(400).json({
      error: { code: 'INVALID_JSON', message: 'Malformed LINE webhook JSON.' },
    });
  }

  const events = Array.isArray(payload.events) ? payload.events : [];
  for (const event of events) {
    try {
      await handleLineEvent(event, req);
    } catch (err) {
      console.error('[LINE_EVENT_ERROR]', err.message);
    }
  }

  return res.status(200).json({ ok: true });
});

async function handleLineEvent(event, req) {
  if (!event || event.type !== 'message') return;
  const lineUserId = event.source?.userId || null;
  const replyToken = event.replyToken || null;
  const msg = event.message || {};
  const db = getDb();

  // 1) Text message: learner sends their FH-XXXX-XXXXXX reference code to link LINE & check status
  if (msg.type === 'text') {
    const refCode = extractPaymentRefFromText(msg.text || '');
    if (!refCode) return;

    const payment = db
      .prepare(
        `SELECT p.*, u.full_name_th, u.full_name_en
         FROM payments p
         JOIN users u ON u.id = p.user_id
         WHERE p.payment_ref = ?`
      )
      .get(refCode);

    if (!payment) {
      await sendLineNotification({
        replyToken,
        lineUserId,
        messages: [
          {
            type: 'text',
            text: `ไม่พบรหัสอ้างอิง ${refCode} ในระบบ กรุณาตรวจสอบรหัสอ้างอิงจากหน้าชำระเงินในระบบ Food Handler Program`,
          },
        ],
      });
      return;
    }

    const displayName = lineUserId ? await fetchLineDisplayName(lineUserId) : null;
    if (lineUserId && payment.status !== 'VERIFIED') {
      db.prepare(
        `UPDATE payments SET line_user_id = ?, line_display_name = COALESCE(?, line_display_name), updated_at = ? WHERE id = ?`
      ).run(lineUserId, displayName, new Date().toISOString(), payment.id);
    }

    const statusLabelMap = {
      UNPAID: 'รอการโอนเงินและส่งสลิป',
      PENDING_VERIFICATION: 'ได้รับสลิปแล้ว — กำลังตรวจสอบ',
      VERIFIED: 'ยืนยันการชำระเงินแล้ว — ปลดล็อกใบประกาศนียบัตรแล้ว',
      REJECTED: 'สลิปไม่ผ่านการตรวจสอบ กรุณาส่งสลิปใหม่อีกครั้ง',
    };

    const flex = buildRnbStatusFlex({
      title: 'สถานะการลงทะเบียน Food Handler',
      badge: statusLabelMap[payment.status] || payment.status,
      statusColor: payment.status === 'VERIFIED' ? '#01687B' : '#C85A32',
      rows: [
        { label: 'รหัสอ้างอิง', value: payment.payment_ref },
        { label: 'ผู้เรียน', value: payment.full_name_th },
        { label: 'ยอดชำระ', value: `${payment.amount_thb.toLocaleString('th-TH')} บาท` },
      ],
      footerNote:
        payment.status === 'VERIFIED'
          ? 'เข้าสู่ระบบ Food Handler Program เพื่อดาวน์โหลดใบประกาศนียบัตรได้เลย'
          : 'กรุณาส่งรูปภาพสลิปโอนเงินในแชตนี้ทันทีหลังโอนเงิน',
    });

    await sendLineNotification({ replyToken, lineUserId, messages: [flex] });
    return;
  }

  // 2) Image message: bank transfer slip sent to LINE OA
  if (msg.type === 'image' && msg.id) {
    const buffer = await downloadLineImageContent(msg.id);
    const detected = detectSafeImageType(buffer);
    if (!detected) return;

    const slipHash = sha256Hex(buffer);
    const existingDup = db
      .prepare('SELECT id, payment_ref FROM payments WHERE slip_sha256 = ?')
      .get(slipHash);

    if (existingDup) {
      writeAuditLog({
        eventType: 'LINE_SLIP_DUPLICATE_BLOCKED',
        targetType: 'payment',
        targetId: existingDup.id,
        req,
        metadata: { paymentRef: existingDup.payment_ref },
      });
      await sendLineNotification({
        replyToken,
        lineUserId,
        messages: [
          {
            type: 'text',
            text: 'สลิปนี้ถูกส่งเข้าสู่ระบบแล้ว หากต้องการความช่วยเหลือ กรุณาพิมพ์รหัสอ้างอิง (FH-XXXX-XXXXXX) หรือติดต่อทีมงาน R&B Transolution',
          },
        ],
      });
      return;
    }

    const ocr = await parseSlipWithGemini(buffer, detected.mime);
    const ocrRef = ocr?.memo ? extractPaymentRefFromText(ocr.memo) : null;

    // Match payment record by OCR memo reference first, then by linked line_user_id
    let payment = null;
    if (ocrRef) {
      payment = db
        .prepare(
          `SELECT p.*, u.full_name_th, u.full_name_en
           FROM payments p JOIN users u ON u.id = p.user_id
           WHERE p.payment_ref = ?`
        )
        .get(ocrRef);
    }
    if (!payment && lineUserId) {
      payment = db
        .prepare(
          `SELECT p.*, u.full_name_th, u.full_name_en
           FROM payments p JOIN users u ON u.id = p.user_id
           WHERE p.line_user_id = ? AND p.status != 'VERIFIED'
           ORDER BY p.updated_at DESC LIMIT 1`
        )
        .get(lineUserId);
    }

    if (!payment) {
      await sendLineNotification({
        replyToken,
        lineUserId,
        messages: [
          {
            type: 'text',
            text: 'ได้รับภาพสลิปแล้ว แต่ยังไม่พบรหัสอ้างอิงผู้เรียน (เช่น FH-2612-XXXXXX) กรุณาพิมพ์รหัสอ้างอิงจากหน้าชำระเงินในระบบก่อน แล้วส่งสลิปอีกครั้งครับ',
          },
        ],
      });
      return;
    }

    // Check duplicate bank_trans_ref if OCR extracted one
    const normalizedTransRef = ocr?.transRef ? ocr.transRef.trim().toUpperCase() : null;
    if (normalizedTransRef) {
      const dupRef = db
        .prepare('SELECT id FROM payments WHERE bank_trans_ref = ? AND id != ?')
        .get(normalizedTransRef, payment.id);
      if (dupRef) {
        await sendLineNotification({
          replyToken,
          lineUserId,
          messages: [
            {
              type: 'text',
              text: 'รหัสธุรกรรมในสลิปนี้ถูกใช้ยืนยันการลงทะเบียนอื่นแล้ว กรุณาติดต่อทีมงาน R&B Transolution',
            },
          ],
        });
        return;
      }
    }

    fs.mkdirSync(config.uploadsDir, { recursive: true });
    const uuidName = `${crypto.randomUUID()}${detected.ext}`;
    fs.writeFileSync(path.join(config.uploadsDir, uuidName), buffer, { mode: 0o600 });

    const displayName = lineUserId ? await fetchLineDisplayName(lineUserId) : null;
    const nowIso = new Date().toISOString();

    const ppCheck = matchesPromptPayAccount(ocr?.receiverAccount, config.bank.promptPayId);
    const receiverMatches =
      ppCheck.matched ||
      (Boolean(ocr?.receiverName) &&
        ocr.receiverName.toLowerCase().includes(config.bank.accountName.toLowerCase().slice(0, 6)));
    const amountMatches = typeof ocr?.amount === 'number' && ocr.amount >= payment.amount_thb;
    const evaluatedOcr = ocr ? evaluateSlipOcr(ocr, config.bank.promptPayId, payment.amount_thb) : null;
    const canAutoApprove =
      config.autoApproveVerifiedSlips &&
      Boolean(ocr?.isSlip) &&
      amountMatches &&
      receiverMatches &&
      Boolean(normalizedTransRef);

    const nextStatus = canAutoApprove ? 'VERIFIED' : 'PENDING_VERIFICATION';

    db.prepare(
      `UPDATE payments
       SET status = ?,
           slip_file_name = ?,
           slip_mime = ?,
           slip_sha256 = ?,
           bank_name = COALESCE(?, bank_name),
           bank_trans_ref = COALESCE(?, bank_trans_ref),
           transfer_amount = COALESCE(?, transfer_amount),
           transfer_datetime = COALESCE(?, transfer_datetime),
           sender_name = COALESCE(?, sender_name),
           ocr_json = ?,
           line_user_id = COALESCE(?, line_user_id),
           line_display_name = COALESCE(?, line_display_name),
           submitted_at = ?,
           verified_at = ?,
           rejection_reason = NULL,
           updated_at = ?
       WHERE id = ?`
    ).run(
      nextStatus,
      uuidName,
      detected.mime,
      slipHash,
      ocr?.bankName || null,
      normalizedTransRef,
      ocr?.amount ?? null,
      ocr?.dateTime || null,
      ocr?.senderName || null,
      evaluatedOcr ? JSON.stringify(evaluatedOcr) : null,
      lineUserId,
      displayName,
      nowIso,
      canAutoApprove ? nowIso : null,
      nowIso,
      payment.id
    );

    writeAuditLog({
      eventType: canAutoApprove ? 'LINE_SLIP_AUTO_VERIFIED' : 'LINE_SLIP_RECEIVED',
      targetType: 'payment',
      targetId: payment.id,
      req,
      metadata: {
        paymentRef: payment.payment_ref,
        ocrAmount: ocr?.amount ?? null,
        autoApproved: canAutoApprove,
      },
    });

    const flex = buildRnbStatusFlex({
      title: canAutoApprove ? 'ยืนยันการชำระเงินสำเร็จ' : 'ได้รับสลิปโอนเงินเรียบร้อยแล้ว',
      badge: canAutoApprove
        ? 'ชำระเงินเรียบร้อย — ปลดล็อกใบประกาศนียบัตรแล้ว'
        : 'กำลังรอเจ้าหน้าที่ตรวจสอบและอนุมัติ',
      statusColor: canAutoApprove ? '#01687B' : '#C85A32',
      rows: [
        { label: 'รหัสอ้างอิง', value: payment.payment_ref },
        { label: 'ผู้เรียน', value: payment.full_name_th },
        {
          label: 'ยอดที่ตรวจพบ',
          value: ocr?.amount ? `${ocr.amount.toLocaleString('th-TH')} บาท` : 'รอเจ้าหน้าที่ตรวจสอบ',
        },
        { label: 'ธนาคาร', value: ocr?.bankName || '-' },
      ],
      footerNote: canAutoApprove
        ? 'คุณสามารถกลับไปที่ระบบ Food Handler Program เพื่อดาวน์โหลดใบประกาศนียบัตร PDF ได้ทันที'
        : 'ทีมงาน R&B Transolution จะตรวจสอบและปลดล็อกใบประกาศนียบัตรให้โดยเร็วที่สุด',
    });

    await sendLineNotification({ replyToken, lineUserId, messages: [flex] });
  }
}

/**
 * Optional HMAC-signed internal bridge for connecting an external Google Apps Script LINE OA bot.
 */
const internalVerifySchema = z.object({
  paymentRef: z.string().regex(PAYMENT_REF_RE),
  bankTransRef: z.string().trim().min(4).max(80),
  bankName: z.string().trim().min(2).max(80),
  transferAmount: z.number().min(config.courseFeeThb),
  transferDatetime: z.string().trim().max(60).optional(),
  lineUserId: z.string().max(64).optional(),
  autoApprove: z.boolean().optional().default(false),
});

router.post(
  '/internal/slip-bridge',
  express.raw({ type: 'application/json', limit: '256kb' }),
  (req, res) => {
    const sig = String(req.headers['x-rnb-signature'] || '');
    const ts = Number(req.headers['x-rnb-timestamp'] || 0);
    if (!ts || Math.abs(Date.now() - ts) > 5 * 60 * 1000) {
      return res.status(401).json({
        error: { code: 'STALE_TIMESTAMP', message: 'Request timestamp expired.' },
      });
    }

    const expected = crypto
      .createHmac('sha256', config.internalWebhookSecret)
      .update(`${ts}.${req.body.toString('utf8')}`)
      .digest('hex');

    if (!timingSafeEqualString(expected, sig)) {
      writeAuditLog({ eventType: 'INTERNAL_BRIDGE_INVALID_SIG', req });
      return res.status(401).json({
        error: { code: 'INVALID_SIGNATURE', message: 'Invalid bridge signature.' },
      });
    }

    let parsedBody;
    try {
      parsedBody = JSON.parse(req.body.toString('utf8'));
    } catch {
      return res.status(400).json({ error: { code: 'INVALID_JSON', message: 'Invalid JSON.' } });
    }

    const parsed = internalVerifySchema.safeParse(parsedBody);
    if (!parsed.success) {
      return res.status(422).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid bridge payload.' },
      });
    }

    const db = getDb();
    const data = parsed.data;
    const payment = db
      .prepare('SELECT id, status, amount_thb FROM payments WHERE payment_ref = ?')
      .get(data.paymentRef.toUpperCase());

    if (!payment) {
      return res.status(404).json({
        error: { code: 'PAYMENT_NOT_FOUND', message: 'Payment reference not found.' },
      });
    }

    const normalizedTrans = data.bankTransRef.toUpperCase();
    const dup = db
      .prepare('SELECT id FROM payments WHERE bank_trans_ref = ? AND id != ?')
      .get(normalizedTrans, payment.id);
    if (dup) {
      return res.status(409).json({
        error: { code: 'DUPLICATE_TRANSACTION_REF', message: 'Transaction reference already used.' },
      });
    }

    const nowIso = new Date().toISOString();
    const approve = data.autoApprove && data.transferAmount >= payment.amount_thb;
    db.prepare(
      `UPDATE payments
       SET status = ?,
           bank_name = ?,
           bank_trans_ref = ?,
           transfer_amount = ?,
           transfer_datetime = COALESCE(?, transfer_datetime),
           line_user_id = COALESCE(?, line_user_id),
           submitted_at = COALESCE(submitted_at, ?),
           verified_at = CASE WHEN ? THEN ? ELSE verified_at END,
           updated_at = ?
       WHERE id = ?`
    ).run(
      approve ? 'VERIFIED' : 'PENDING_VERIFICATION',
      data.bankName,
      normalizedTrans,
      data.transferAmount,
      data.transferDatetime || null,
      data.lineUserId || null,
      nowIso,
      approve ? 1 : 0,
      nowIso,
      nowIso,
      payment.id
    );

    writeAuditLog({
      eventType: approve ? 'BRIDGE_PAYMENT_VERIFIED' : 'BRIDGE_SLIP_LOGGED',
      targetType: 'payment',
      targetId: payment.id,
      req,
      metadata: { paymentRef: data.paymentRef, amount: data.transferAmount },
    });

    return res.json({ ok: true, status: approve ? 'VERIFIED' : 'PENDING_VERIFICATION' });
  }
);

export default router;
