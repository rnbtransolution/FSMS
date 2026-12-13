import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { config } from '../server/config.js';
import { getDb, closeDb } from '../server/db/database.js';
import {
  generateCertCode,
  generatePaymentRef,
  hashPassword,
  sha256Hex,
  signCertificatePayload,
} from '../server/services/security.js';
import { CURRICULUM_MODULES } from '../server/data/curriculum.js';

const db = getDb();
const nowIso = new Date().toISOString();

function upsertUser({ email, password, role, fullNameTh, fullNameEn, phone, organization, businessType }) {
  const { hash, salt } = hashPassword(password);
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    db.prepare(
      `UPDATE users SET password_hash = ?, password_salt = ?, role = ?, full_name_th = ?, full_name_en = ?,
       phone = ?, organization = ?, business_type = ?, failed_login_attempts = 0, locked_until = NULL, updated_at = ?
       WHERE id = ?`
    ).run(hash, salt, role, fullNameTh, fullNameEn, phone, organization, businessType, nowIso, existing.id);
    return existing.id;
  }
  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO users (id, email, password_hash, password_salt, role, full_name_th, full_name_en, phone, organization, business_type, pdpa_consent_at, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, email, hash, salt, role, fullNameTh, fullNameEn, phone, organization, businessType, nowIso, nowIso, nowIso);
  return id;
}

function seedFull4HourProgress(userId) {
  for (const mod of CURRICULUM_MODULES) {
    const chIds = JSON.stringify(mod.chapters.map((c) => c.id));
    db.prepare(
      `INSERT INTO module_progress (user_id, module_id, time_spent_seconds, last_heartbeat_at, chapters_viewed_json, knowledge_check_passed, completed_at)
       VALUES (?, ?, ?, ?, ?, 1, ?)
       ON CONFLICT(user_id, module_id) DO UPDATE SET
         time_spent_seconds = excluded.time_spent_seconds,
         chapters_viewed_json = excluded.chapters_viewed_json,
         knowledge_check_passed = 1,
         completed_at = excluded.completed_at`
    ).run(userId, mod.id, config.moduleMinStudySeconds, nowIso, chIds, nowIso);
  }
}

// 1. Admin account
const adminId = upsertUser({
  email: 'admin@rnb-transolution.com',
  password: 'Admin#Local2026!',
  role: 'admin',
  fullNameTh: 'นายอิทธิรัตน์ แนวหล่า',
  fullNameEn: 'Itthirat Naewla',
  phone: '089-104-1992',
  organization: 'R&B Transolution',
  businessType: 'other',
});

// 2. Sample Learner A: Completed all 5 hours, scored 95%, payment VERIFIED -> ready to download 5-Hr PDF certificate
const learnerAId = upsertUser({
  email: 'somchai.demo@example.com',
  password: 'Demo#User2026!',
  role: 'learner',
  fullNameTh: 'นายสมชาย รักสุขอนามัย',
  fullNameEn: 'Somchai Raksukhanamai',
  phone: '081-234-5678',
  organization: 'Siam Heritage Kitchen & Cafe',
  businessType: 'restaurant',
});
seedFull4HourProgress(learnerAId);

let attemptA = db.prepare('SELECT id FROM exam_attempts WHERE user_id = ? AND passed = 1 LIMIT 1').get(learnerAId);
if (!attemptA) {
  const attemptId = crypto.randomUUID();
  db.prepare(
    `INSERT INTO exam_attempts (id, user_id, question_order_json, option_maps_json, answers_json, correct_count, total_questions, score_percent, passed, status, started_at, submitted_at)
     VALUES (?, ?, '[]', '{}', '{}', 19, 20, 95, 1, 'SUBMITTED', ?, ?)`
  ).run(attemptId, learnerAId, nowIso, nowIso);
  attemptA = { id: attemptId };
}

let payA = db.prepare('SELECT id, payment_ref FROM payments WHERE user_id = ?').get(learnerAId);
if (!payA) {
  const payId = crypto.randomUUID();
  const ref = generatePaymentRef();
  db.prepare(
    `INSERT INTO payments (id, user_id, payment_ref, amount_thb, status, bank_name, bank_trans_ref, transfer_amount, transfer_datetime, sender_name, line_display_name, submitted_at, verified_by, verified_at, created_at, updated_at)
     VALUES (?, ?, ?, 500, 'VERIFIED', 'ธนาคารไทยพาณิชย์ (SCB)', 'DEMO-TX-950001', 500, ?, 'สมชาย รักสุขอนามัย', 'Somchai Kitchen', ?, ?, ?, ?, ?)`
  ).run(payId, learnerAId, ref, nowIso, nowIso, adminId, nowIso, nowIso, nowIso);
  payA = { id: payId, payment_ref: ref };
}

let certA = db.prepare('SELECT cert_code FROM certificates WHERE user_id = ?').get(learnerAId);
if (!certA) {
  const certCode = generateCertCode();
  const sig = signCertificatePayload({
    certCode,
    userId: learnerAId,
    recipientNameEn: 'Somchai Raksukhanamai',
    scorePercent: 95,
    issuedAt: nowIso,
  });
  db.prepare(
    `INSERT INTO certificates (id, cert_code, user_id, exam_attempt_id, payment_id, recipient_name_th, recipient_name_en, organization, score_percent, issued_at, hmac_signature, status)
     VALUES (?, ?, ?, ?, ?, 'นายสมชาย รักสุขอนามัย', 'Somchai Raksukhanamai', 'Siam Heritage Kitchen & Cafe', 95, ?, ?, 'ACTIVE')`
  ).run(crypto.randomUUID(), certCode, learnerAId, attemptA.id, payA.id, nowIso, sig);
  certA = { cert_code: certCode };
}

// 3. Sample Learner B: Completed 4 hrs, passed 90%, slip PENDING_VERIFICATION
const learnerBId = upsertUser({
  email: 'malee.demo@example.com',
  password: 'Demo#User2026!',
  role: 'learner',
  fullNameTh: 'นางสาวมาลี สุขใจ',
  fullNameEn: 'Malee Sukjai',
  phone: '089-765-4321',
  organization: 'Chao Phraya Riverside Hotel',
  businessType: 'hotel',
});
seedFull4HourProgress(learnerBId);

const attemptB = db.prepare('SELECT id FROM exam_attempts WHERE user_id = ? AND passed = 1 LIMIT 1').get(learnerBId);
if (!attemptB) {
  db.prepare(
    `INSERT INTO exam_attempts (id, user_id, question_order_json, option_maps_json, answers_json, correct_count, total_questions, score_percent, passed, status, started_at, submitted_at)
     VALUES (?, ?, '[]', '{}', '{}', 18, 20, 90, 1, 'SUBMITTED', ?, ?)`
  ).run(crypto.randomUUID(), learnerBId, nowIso, nowIso);
}

const payB = db.prepare('SELECT id FROM payments WHERE user_id = ?').get(learnerBId);
if (!payB) {
  fs.mkdirSync(config.uploadsDir, { recursive: true });
  const sampleQrSrc = path.resolve(import.meta.dirname, '../client/public/brand/line-oa-qr.png');
  const slipBuf = fs.readFileSync(sampleQrSrc);
  const slipName = `${crypto.randomUUID()}.png`;
  fs.writeFileSync(path.join(config.uploadsDir, slipName), slipBuf, { mode: 0o600 });

  db.prepare(
    `INSERT INTO payments (id, user_id, payment_ref, amount_thb, status, slip_file_name, slip_mime, slip_sha256, bank_name, bank_trans_ref, transfer_amount, transfer_datetime, sender_name, note_from_learner, line_display_name, submitted_at, created_at, updated_at)
     VALUES (?, ?, ?, 500, 'PENDING_VERIFICATION', ?, 'image/png', ?, 'ธนาคารกสิกรไทย (KBank)', 'DEMO-TX-900002', 500, ?, 'มาลี สุขใจ', 'ส่งสลิปผ่าน LINE OA @rnbtransolution แล้วครับ', 'Malee F&B', ?, ?, ?)`
  ).run(crypto.randomUUID(), learnerBId, generatePaymentRef(), slipName, sha256Hex(slipBuf), nowIso, nowIso, nowIso, nowIso);
}

// 4. Sample Learner C: Completed 5 hrs, failed exam at 75% -> shows active 6-hour retake cooldown!
const learnerCId = upsertUser({
  email: 'nattapong.demo@example.com',
  password: 'Demo#User2026!',
  role: 'learner',
  fullNameTh: 'นายณัฐพงษ์ ครัวทอง',
  fullNameEn: 'Nattapong Kruathong',
  phone: '086-555-1234',
  organization: 'Lanna Roast Cafe',
  businessType: 'cafe',
});
seedFull4HourProgress(learnerCId);

const attemptC = db.prepare('SELECT id FROM exam_attempts WHERE user_id = ? LIMIT 1').get(learnerCId);
if (!attemptC) {
  db.prepare(
    `INSERT INTO exam_attempts (id, user_id, question_order_json, option_maps_json, answers_json, correct_count, total_questions, score_percent, passed, status, started_at, submitted_at)
     VALUES (?, ?, '[]', '{}', '{}', 15, 20, 75, 0, 'SUBMITTED', ?, ?)`
  ).run(crypto.randomUUID(), learnerCId, nowIso, nowIso);
}

const payC = db.prepare('SELECT id FROM payments WHERE user_id = ?').get(learnerCId);
if (!payC) {
  db.prepare(
    `INSERT INTO payments (id, user_id, payment_ref, amount_thb, status, created_at, updated_at)
     VALUES (?, ?, ?, 500, 'UNPAID', ?, ?)`
  ).run(crypto.randomUUID(), learnerCId, generatePaymentRef(), nowIso, nowIso);
}

console.log('5-Hour Demo seed complete! Sample Verified Cert:', certA.cert_code);
closeDb();
