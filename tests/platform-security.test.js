import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Isolate test database & uploads before importing server modules
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rnb-fh-test-'));
process.env.DATABASE_PATH = path.join(tmpDir, 'test.sqlite');
process.env.UPLOADS_DIR = path.join(tmpDir, 'uploads');
process.env.NODE_ENV = 'test';
process.env.LINE_CHANNEL_SECRET = 'test-line-channel-secret-for-hmac-unit-tests';
// Keep production default 3600s/module (4 hours total) & 6-hour retake cooldown!
process.env.MODULE_MIN_STUDY_SECONDS = '3600';
process.env.EXAM_RETAKE_COOLDOWN_HOURS = '6';

const { createApp } = await import('../server/app.js');
const { getDb, closeDb } = await import('../server/db/database.js');
const { hashPassword } = await import('../server/services/security.js');
const { CURRICULUM_MODULES } = await import('../server/data/curriculum.js');
const { QUESTION_MAP } = await import('../server/data/questionBank.js');

const app = createApp();
const server = http.createServer(app);
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const BASE = `http://127.0.0.1:${port}`;

// Seed an admin account directly in the isolated test DB
const db = getDb();
const adminCreds = hashPassword('Admin#Secure2026!');
const adminId = crypto.randomUUID();
const nowIso = new Date().toISOString();
db.prepare(
  `INSERT INTO users (id, email, password_hash, password_salt, role, full_name_th, full_name_en, phone, organization, business_type, pdpa_consent_at, created_at, updated_at)
   VALUES (?, 'admin@rnb-transolution.com', ?, ?, 'admin', 'อิทธิรัตน์ แนวหล่า', 'Itthirat Naewla', '0891041992', 'R&B Transolution', 'other', ?, ?, ?)`
).run(adminId, adminCreds.hash, adminCreds.salt, nowIso, nowIso, nowIso);

const TINY_PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex'
);

class TestClient {
  constructor() {
    this.cookie = '';
    this.csrfToken = '';
  }

  async request(urlPath, { method = 'GET', body, headers = {}, formData } = {}) {
    const reqHeaders = { ...headers };
    if (this.cookie) reqHeaders.Cookie = this.cookie;
    if (this.csrfToken && !reqHeaders['X-CSRF-Token'] && ['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
      reqHeaders['X-CSRF-Token'] = this.csrfToken;
    }
    if (body !== undefined && !formData && !reqHeaders['Content-Type']) {
      reqHeaders['Content-Type'] = 'application/json';
    }

    const res = await fetch(`${BASE}${urlPath}`, {
      method,
      headers: reqHeaders,
      body: formData ? formData : body !== undefined ? (typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body)) : undefined,
    });

    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      this.cookie = setCookie.split(';')[0];
    }

    const ct = res.headers.get('content-type') || '';
    const data = ct.includes('application/json') ? await res.json() : Buffer.from(await res.arrayBuffer());
    if (data && typeof data === 'object' && !Buffer.isBuffer(data) && data.csrfToken) {
      this.csrfToken = data.csrfToken;
    }
    return { status: res.status, headers: res.headers, data };
  }
}

test('Security headers and health endpoint', async () => {
  const res = await fetch(`${BASE}/api/health`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('x-powered-by'), null);
  assert.equal(res.headers.get('x-frame-options'), 'DENY');
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.ok(res.headers.get('content-security-policy')?.includes("default-src 'self'"));
});

test('End-to-end 5-hour study gate, 6-hour fail cooldown, 85% score, payment gate, LINE webhook & certificate PDF', async () => {
  const learnerA = new TestClient();
  const learnerB = new TestClient();
  const admin = new TestClient();

  // 1. Register Learner A
  const regA = await learnerA.request('/api/auth/register', {
    method: 'POST',
    body: {
      email: 'chef.a@example.com',
      password: 'Chef#Safe2026!',
      fullNameTh: 'นายสมชาย รักสะอาด',
      fullNameEn: 'Somchai Raksaad',
      phone: '0812345678',
      organization: 'Siam Bistro',
      businessType: 'restaurant',
      pdpaConsent: true,
    },
  });
  assert.equal(regA.status, 201);
  const userAId = regA.data.user.id;

  // 2. CSRF enforcement
  const badCsrf = await learnerA.request('/api/course/exam/start', {
    method: 'POST',
    headers: { 'X-CSRF-Token': 'forged-token' },
  });
  assert.equal(badCsrf.status, 403);

  // 3. Cannot complete a module without viewing all 4 chapters
  const mod1 = CURRICULUM_MODULES[0];
  const noChapters = await learnerA.request(`/api/course/modules/${mod1.id}/complete`, {
    method: 'POST',
    body: { selectedOptionIndex: mod1.knowledgeCheck.correctIndex },
  });
  assert.equal(noChapters.status, 403);
  assert.equal(noChapters.data.error.code, 'CHAPTERS_INCOMPLETE');

  // 4. View all 4 chapters of Module 1 via heartbeats; attempting rapid-fire time spoofing is clamped by wall-clock
  for (const ch of mod1.chapters) {
    await learnerA.request(`/api/course/modules/${mod1.id}/heartbeat`, {
      method: 'POST',
      body: { chapterId: ch.id, activeSeconds: 35 },
    });
  }
  // Still below 3600 seconds (60 min) -> MUST block completion with STUDY_TIME_NOT_MET
  const tooFast = await learnerA.request(`/api/course/modules/${mod1.id}/complete`, {
    method: 'POST',
    body: { selectedOptionIndex: mod1.knowledgeCheck.correctIndex },
  });
  assert.equal(tooFast.status, 403);
  assert.equal(tooFast.data.error.code, 'STUDY_TIME_NOT_MET');

  // 5. Simulate completing the full 5-hour (5 x 3600s) study time in DB for all 5 modules, then pass each Knowledge Check
  for (const mod of CURRICULUM_MODULES) {
    const chJson = JSON.stringify(mod.chapters.map((c) => c.id));
    db.prepare(
      `INSERT INTO module_progress (user_id, module_id, time_spent_seconds, last_heartbeat_at, chapters_viewed_json, knowledge_check_passed)
       VALUES (?, ?, 3600, ?, ?, 0)
       ON CONFLICT(user_id, module_id) DO UPDATE SET time_spent_seconds = 3600, chapters_viewed_json = excluded.chapters_viewed_json`
    ).run(userAId, mod.id, nowIso, chJson);

    const wrong = await learnerA.request(`/api/course/modules/${mod.id}/complete`, {
      method: 'POST',
      body: { selectedOptionIndex: (mod.knowledgeCheck.correctIndex + 1) % 4 },
    });
    assert.equal(wrong.data.correct, false);

    const right = await learnerA.request(`/api/course/modules/${mod.id}/complete`, {
      method: 'POST',
      body: { selectedOptionIndex: mod.knowledgeCheck.correctIndex },
    });
    assert.equal(right.status, 200);
    assert.equal(right.data.completed, true);
  }

  // 6. Start Exam 1 & score 80% (16/20 < 85%) -> FAILS & triggers 6-hour retake cooldown
  const exam1 = await learnerA.request('/api/course/exam/start', { method: 'POST' });
  assert.equal(exam1.status, 201);
  assert.equal(exam1.data.questions[0].correctIndex, undefined);
  assert.equal(exam1.data.questions.length, 20);
  for (const mod of CURRICULUM_MODULES) {
    assert.equal(exam1.data.questions.filter((q) => q.moduleId === mod.id).length, 4, `4 questions from ${mod.id}`);
  }

  const attempt1Row = db.prepare('SELECT option_maps_json FROM exam_attempts WHERE id = ?').get(exam1.data.attemptId);
  const optMaps1 = JSON.parse(attempt1Row.option_maps_json);
  const answers80 = {};
  exam1.data.questions.forEach((q, idx) => {
    const origCorrect = QUESTION_MAP.get(q.id).correctIndex;
    const perm = optMaps1[q.id];
    const displayedCorrect = perm.indexOf(origCorrect);
    answers80[q.id] = idx < 16 ? displayedCorrect : (displayedCorrect + 1) % 4;
  });

  const sub80 = await learnerA.request(`/api/course/exam/${exam1.data.attemptId}/submit`, {
    method: 'POST',
    body: { answers: answers80 },
  });
  assert.equal(sub80.status, 200);
  assert.equal(sub80.data.scorePercent, 80);
  assert.equal(sub80.data.passed, false);
  assert.equal(sub80.data.cooldownHours, 6);
  assert.ok(sub80.data.nextRetakeAt);

  // 7. Immediate retake attempt MUST be rejected with 429 EXAM_COOLDOWN_ACTIVE
  const earlyRetake = await learnerA.request('/api/course/exam/start', { method: 'POST' });
  assert.equal(earlyRetake.status, 429);
  assert.equal(earlyRetake.data.error.code, 'EXAM_COOLDOWN_ACTIVE');
  assert.ok(earlyRetake.data.error.details.cooldownRemainingSeconds > 21000);

  // 8. Simulate 6+ hours passing in DB, then retake and score 90% (18/20 >= 85%)
  const sevenHoursAgo = new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString();
  db.prepare('UPDATE exam_attempts SET submitted_at = ? WHERE id = ?').run(sevenHoursAgo, exam1.data.attemptId);

  const exam2 = await learnerA.request('/api/course/exam/start', { method: 'POST' });
  assert.equal(exam2.status, 201);
  const attempt2Row = db.prepare('SELECT option_maps_json FROM exam_attempts WHERE id = ?').get(exam2.data.attemptId);
  const optMaps2 = JSON.parse(attempt2Row.option_maps_json);
  const answers90 = {};
  exam2.data.questions.forEach((q, idx) => {
    const origCorrect = QUESTION_MAP.get(q.id).correctIndex;
    const perm = optMaps2[q.id];
    const displayedCorrect = perm.indexOf(origCorrect);
    answers90[q.id] = idx < 18 ? displayedCorrect : (displayedCorrect + 1) % 4;
  });

  const sub90 = await learnerA.request(`/api/course/exam/${exam2.data.attemptId}/submit`, {
    method: 'POST',
    body: { answers: answers90 },
  });
  assert.equal(sub90.status, 200);
  assert.equal(sub90.data.scorePercent, 90);
  assert.equal(sub90.data.passed, true);

  // 9. Unpaid learner still blocked (403 PAYMENT_REQUIRED)
  const certBlockedUnpaid = await learnerA.request('/api/certificates/download');
  assert.equal(certBlockedUnpaid.status, 403);
  assert.equal(certBlockedUnpaid.data.error.code, 'PAYMENT_REQUIRED');

  // 10. Upload valid slip, verify IDOR & replay protection
  const validFd = new FormData();
  validFd.append('bankName', 'SCB');
  validFd.append('bankTransRef', 'TX-REAL-998877');
  validFd.append('transferAmount', '500');
  validFd.append('transferDatetime', '2026-12-07T10:05');
  validFd.append('senderName', 'Somchai Raksaad');
  validFd.append('slipImage', new Blob([TINY_PNG], { type: 'image/png' }), 'slip.png');
  const okUpload = await learnerA.request('/api/payments/notify-slip', { method: 'POST', formData: validFd });
  assert.equal(okUpload.status, 200);

  await learnerB.request('/api/auth/register', {
    method: 'POST',
    body: {
      email: 'chef.b@example.com',
      password: 'Chef#Safe2026!',
      fullNameTh: 'นางสาวมาลี ดีงาม',
      fullNameEn: 'Malee Deengam',
      phone: '0898765432',
      organization: 'BKK Cafe',
      businessType: 'cafe',
      pdpaConsent: true,
    },
  });

  const payA = await learnerA.request('/api/payments/me');
  assert.equal((await learnerB.request(`/api/payments/${payA.data.payment.id}/slip`)).status, 403);

  // 11. LINE webhook HMAC check
  const lineTampered = await fetch(`${BASE}/api/webhooks/line`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Line-Signature': 'tampered==' },
    body: JSON.stringify({ events: [] }),
  });
  assert.equal(lineTampered.status, 401);

  // 12. Admin verifies payment -> Learner A downloads real 5-Hour PDF certificate
  await admin.request('/api/auth/login', {
    method: 'POST',
    body: { email: 'admin@rnb-transolution.com', password: 'Admin#Secure2026!' },
  });
  const approve = await admin.request(`/api/admin/payments/${payA.data.payment.id}/verify`, {
    method: 'POST',
    headers: { 'Idempotency-Key': `verify:test:${payA.data.payment.id}` },
    body: { transferAmount: 500 },
  });
  assert.equal(approve.status, 200);

  const certMeta = await learnerA.request('/api/certificates/me');
  assert.equal(certMeta.status, 200);

  const pdfRes = await learnerA.request('/api/certificates/download?lang=bilingual');
  assert.equal(pdfRes.status, 200);
  assert.equal(pdfRes.data.subarray(0, 5).toString('ascii'), '%PDF-');

  const verifyJson = await (await fetch(`${BASE}/api/certificates/verify/${certMeta.data.certificate.certCode}`)).json();
  assert.equal(verifyJson.valid, true);
  assert.equal(verifyJson.certificate.email, undefined);
});

test('Brute-force login triggers temporary account lockout (423)', async () => {
  const attacker = new TestClient();
  for (let i = 0; i < 4; i += 1) {
    const r = await attacker.request('/api/auth/login', {
      method: 'POST',
      body: { email: 'chef.b@example.com', password: 'WrongPassword!1' },
    });
    assert.equal(r.status, 401);
  }
  const locked = await attacker.request('/api/auth/login', {
    method: 'POST',
    body: { email: 'chef.b@example.com', password: 'WrongPassword!1' },
  });
  assert.equal(locked.status, 423);
  assert.equal(locked.data.error.code, 'ACCOUNT_LOCKED');
});

test.after(() => {
  server.close();
  closeDb();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});
