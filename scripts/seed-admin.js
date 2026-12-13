import crypto from 'node:crypto';
import { getDb, closeDb } from '../server/db/database.js';
import { hashPassword } from '../server/services/security.js';

const email = (process.env.ADMIN_EMAIL || 'services@rnb-transolution.com').trim().toLowerCase();
const fullNameEn = (process.env.ADMIN_NAME_EN || 'Itthirat Naewla').trim();
const fullNameTh = (process.env.ADMIN_NAME_TH || 'อิทธิรัตน์ แนวหล่า').trim();
let password = (process.env.ADMIN_INITIAL_PASSWORD || '').trim();

let generated = false;
if (!password) {
  password = `RnB#${crypto.randomBytes(9).toString('base64url')}9!`;
  generated = true;
}

if (password.length < 10) {
  console.error('ADMIN_INITIAL_PASSWORD must be at least 10 characters.');
  process.exit(1);
}

const db = getDb();
const { hash, salt } = hashPassword(password);
const nowIso = new Date().toISOString();

const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
if (existing) {
  db.prepare(
    `UPDATE users
     SET password_hash = ?, password_salt = ?, role = 'admin',
         full_name_th = ?, full_name_en = ?, failed_login_attempts = 0, locked_until = NULL, updated_at = ?
     WHERE id = ?`
  ).run(hash, salt, fullNameTh, fullNameEn, nowIso, existing.id);
  console.log(`Updated admin account: ${email}`);
} else {
  db.prepare(
    `INSERT INTO users (
       id, email, password_hash, password_salt, role,
       full_name_th, full_name_en, phone, organization, business_type,
       pdpa_consent_at, created_at, updated_at
     ) VALUES (?, ?, ?, ?, 'admin', ?, ?, '089-104-1992', 'R&B Transolution', 'other', ?, ?, ?)`
  ).run(crypto.randomUUID(), email, hash, salt, fullNameTh, fullNameEn, nowIso, nowIso, nowIso);
  console.log(`Created admin account: ${email}`);
}

if (generated) {
  console.log('Generated one-time initial password (save securely and rotate after first login):');
  console.log(`  Email:    ${email}`);
  console.log(`  Password: ${password}`);
}

closeDb();
