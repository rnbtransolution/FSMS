import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rnb-fh-admin-edit-'));
process.env.DATABASE_PATH = path.join(tmpDir, 'test.sqlite');
process.env.UPLOADS_DIR = path.join(tmpDir, 'uploads');
process.env.NODE_ENV = 'test';
process.env.MODULE_MIN_STUDY_SECONDS = '3600';
process.env.EXAM_RETAKE_COOLDOWN_HOURS = '6';

const { createApp } = await import('../server/app.js');
const { getDb, closeDb } = await import('../server/db/database.js');
const { generateCertCode, hashPassword, signCertificatePayload } = await import('../server/services/security.js');

const app = createApp();
const server = http.createServer(app);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const BASE = `http://127.0.0.1:${port}`;

const db = getDb();
const adminCreds = hashPassword('Admin#Secure2026!');
const adminId = crypto.randomUUID();
const nowIso = new Date().toISOString();
db.prepare(
  `INSERT INTO users (id, email, password_hash, password_salt, role, full_name_th, full_name_en, phone, organization, business_type, pdpa_consent_at, created_at, updated_at)
   VALUES (?, 'admin.edit@rnb-transolution.com', ?, ?, 'admin', 'อิทธิรัตน์ แนวหล่า', 'Itthirat Naewla', '0891041992', 'R&B Transolution', 'other', ?, ?, ?)`
).run(adminId, adminCreds.hash, adminCreds.salt, nowIso, nowIso, nowIso);

class TestClient {
  constructor() {
    this.cookie = '';
    this.csrfToken = '';
  }

  async request(urlPath, { method = 'GET', body, headers = {} } = {}) {
    const reqHeaders = { ...headers };
    if (this.cookie) reqHeaders.Cookie = this.cookie;
    if (this.csrfToken && !reqHeaders['X-CSRF-Token'] && ['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
      reqHeaders['X-CSRF-Token'] = this.csrfToken;
    }
    if (body !== undefined && !reqHeaders['Content-Type']) {
      reqHeaders['Content-Type'] = 'application/json';
    }
    const res = await fetch(`${BASE}${urlPath}`, {
      method,
      headers: reqHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) this.cookie = setCookie.split(';')[0];
    const data = await res.json();
    if (data && typeof data === 'object' && data.csrfToken) {
      this.csrfToken = data.csrfToken;
    }
    return { status: res.status, data };
  }
}

test('Admin learner profile editor enforces RBAC, validates email conflicts, resets passwords, and re-signs active certificates', async () => {
  const learnerOne = new TestClient();
  const learnerTwo = new TestClient();
  const admin = new TestClient();

  const reg1 = await learnerOne.request('/api/auth/register', {
    method: 'POST',
    body: {
      email: 'typo.learner@example.com',
      password: 'Learner#1Password!',
      fullNameTh: 'สมชาย พิมพ์ผิด',
      fullNameEn: 'Somchai Typo',
      phone: '0811112222',
      organization: 'Old Kitchen Co',
      businessType: 'restaurant',
      pdpaConsent: true,
    },
  });
  assert.equal(reg1.status, 201);
  const learner1Id = reg1.data.user.id;

  const reg2 = await learnerTwo.request('/api/auth/register', {
    method: 'POST',
    body: {
      email: 'other.learner@example.com',
      password: 'Learner#2Password!',
      fullNameTh: 'มาลี ถูกต้อง',
      fullNameEn: 'Malee Correct',
      phone: '0899998888',
      organization: 'Cafe Two',
      businessType: 'cafe',
      pdpaConsent: true,
    },
  });
  assert.equal(reg2.status, 201);

  // Non-admin cannot list or edit learners
  const forbiddenList = await learnerOne.request('/api/admin/users');
  assert.equal(forbiddenList.status, 403);
  const forbiddenPatch = await learnerOne.request(`/api/admin/users/${learner1Id}`, {
    method: 'PATCH',
    body: {
      fullNameTh: 'แก้ไขเอง',
      fullNameEn: 'Self Edit',
      email: 'typo.learner@example.com',
      phone: '0811112222',
      organization: 'Old Kitchen Co',
      businessType: 'restaurant',
    },
  });
  assert.equal(forbiddenPatch.status, 403);

  // Seed an active certificate for Learner 1 directly in DB to test certificate re-signing
  const paymentRow = db.prepare('SELECT id FROM payments WHERE user_id = ?').get(learner1Id);
  const attemptId = crypto.randomUUID();
  db.prepare(
    `INSERT INTO exam_attempts (id, user_id, question_order_json, option_maps_json, total_questions, score_percent, passed, status, started_at, submitted_at)
     VALUES (?, ?, '[]', '{}', 20, 95, 1, 'SUBMITTED', ?, ?)`
  ).run(attemptId, learner1Id, nowIso, nowIso);
  const certCode = generateCertCode();
  const initialSig = signCertificatePayload({
    certCode,
    userId: learner1Id,
    recipientNameEn: 'Somchai Typo',
    scorePercent: 95,
    issuedAt: nowIso,
  });
  db.prepare(
    `INSERT INTO certificates (id, cert_code, user_id, exam_attempt_id, payment_id, recipient_name_th, recipient_name_en, organization, score_percent, issued_at, hmac_signature, status)
     VALUES (?, ?, ?, ?, ?, 'สมชาย พิมพ์ผิด', 'Somchai Typo', 'Old Kitchen Co', 95, ?, ?, 'ACTIVE')`
  ).run(crypto.randomUUID(), certCode, learner1Id, attemptId, paymentRow.id, nowIso, initialSig);

  // Sign in as admin
  const adminLogin = await admin.request('/api/auth/login', {
    method: 'POST',
    body: { email: 'admin.edit@rnb-transolution.com', password: 'Admin#Secure2026!' },
  });
  assert.equal(adminLogin.status, 200);

  // List learners
  const listRes = await admin.request('/api/admin/users?search=typo');
  assert.equal(listRes.status, 200);
  assert.equal(listRes.data.data.length, 1);
  assert.equal(listRes.data.data[0].certCode, certCode);

  // Duplicate email rejected with 409
  const dupRes = await admin.request(`/api/admin/users/${learner1Id}`, {
    method: 'PATCH',
    body: {
      fullNameTh: 'สมชาย ถูกต้องแล้ว',
      fullNameEn: 'Somchai Corrected',
      email: 'other.learner@example.com',
      phone: '0811112222',
      organization: 'New Bistro Co',
      businessType: 'hotel',
    },
  });
  assert.equal(dupRes.status, 409);

  // Valid admin update + password reset + active certificate re-sign
  const patchRes = await admin.request(`/api/admin/users/${learner1Id}`, {
    method: 'PATCH',
    body: {
      fullNameTh: 'สมชาย ถูกต้องแล้ว',
      fullNameEn: 'Somchai Corrected',
      email: 'corrected.learner@example.com',
      phone: '0822223333',
      organization: 'New Bistro Co',
      businessType: 'hotel',
      unlockAccount: true,
      newPassword: 'Temp#Reset2026!',
    },
  });
  assert.equal(patchRes.status, 200);
  assert.equal(patchRes.data.certificateResigned, true);
  assert.equal(patchRes.data.user.fullNameEn, 'Somchai Corrected');

  // Verify public certificate endpoint validates the re-signed HMAC & updated name
  const verifyRes = await fetch(`${BASE}/api/certificates/verify/${certCode}`);
  assert.equal(verifyRes.status, 200);
  const verifyData = await verifyRes.json();
  assert.equal(verifyData.valid, true);
  assert.equal(verifyData.signatureValid, true);
  assert.equal(verifyData.certificate.recipientNameTh, 'สมชาย ถูกต้องแล้ว');
  assert.equal(verifyData.certificate.recipientNameEn, 'Somchai Corrected');
  assert.equal(verifyData.certificate.organization, 'New Bistro Co');

  // Old password fails; new temporary password succeeds
  const oldLogin = await new TestClient().request('/api/auth/login', {
    method: 'POST',
    body: { email: 'corrected.learner@example.com', password: 'Learner#1Password!' },
  });
  assert.equal(oldLogin.status, 401);

  const newLogin = await new TestClient().request('/api/auth/login', {
    method: 'POST',
    body: { email: 'corrected.learner@example.com', password: 'Temp#Reset2026!' },
  });
  assert.equal(newLogin.status, 200);
});

test.after(() => {
  closeDb();
  server.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});
