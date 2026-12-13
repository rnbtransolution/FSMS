import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config.js';

let dbInstance = null;

export function getDb(customPath) {
  if (dbInstance && !customPath) return dbInstance;

  const dbPath = customPath || config.databasePath;
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');

  migrateSchema(db);

  if (!customPath) {
    dbInstance = db;
  }
  return db;
}

export function setDbForTesting(db) {
  dbInstance = db;
}

export function closeDb() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}

function migrateSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'learner' CHECK (role IN ('learner', 'admin')),
      full_name_th TEXT NOT NULL,
      full_name_en TEXT NOT NULL,
      phone TEXT,
      organization TEXT,
      business_type TEXT DEFAULT 'restaurant',
      pdpa_consent_at TEXT NOT NULL,
      failed_login_attempts INTEGER NOT NULL DEFAULT 0,
      locked_until TEXT,
      last_login_at TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      csrf_token TEXT NOT NULL,
      ip_address TEXT,
      user_agent TEXT,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

    CREATE TABLE IF NOT EXISTS module_progress (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      module_id TEXT NOT NULL,
      time_spent_seconds INTEGER NOT NULL DEFAULT 0,
      last_heartbeat_at TEXT,
      chapters_viewed_json TEXT NOT NULL DEFAULT '[]',
      knowledge_check_passed INTEGER NOT NULL DEFAULT 0,
      completed_at TEXT,
      PRIMARY KEY (user_id, module_id)
    );

    CREATE TABLE IF NOT EXISTS exam_attempts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      question_order_json TEXT NOT NULL,
      option_maps_json TEXT NOT NULL,
      answers_json TEXT,
      correct_count INTEGER,
      total_questions INTEGER NOT NULL,
      score_percent INTEGER,
      passed INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'IN_PROGRESS' CHECK (status IN ('IN_PROGRESS', 'SUBMITTED')),
      started_at TEXT NOT NULL,
      submitted_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_exam_attempts_user_id ON exam_attempts(user_id);

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      payment_ref TEXT NOT NULL UNIQUE,
      amount_thb INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'UNPAID' CHECK (status IN ('UNPAID', 'PENDING_VERIFICATION', 'VERIFIED', 'REJECTED')),
      slip_file_name TEXT,
      slip_mime TEXT,
      slip_sha256 TEXT UNIQUE,
      bank_name TEXT,
      bank_trans_ref TEXT UNIQUE,
      transfer_amount REAL,
      transfer_datetime TEXT,
      sender_name TEXT,
      note_from_learner TEXT,
      ocr_json TEXT,
      line_user_id TEXT,
      line_display_name TEXT,
      submitted_at TEXT,
      verified_by TEXT REFERENCES users(id) ON DELETE SET NULL,
      verified_at TEXT,
      rejection_reason TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
    CREATE INDEX IF NOT EXISTS idx_payments_ref ON payments(payment_ref);

    CREATE TABLE IF NOT EXISTS certificates (
      id TEXT PRIMARY KEY,
      cert_code TEXT NOT NULL UNIQUE,
      user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
      exam_attempt_id TEXT NOT NULL REFERENCES exam_attempts(id),
      payment_id TEXT NOT NULL REFERENCES payments(id),
      recipient_name_th TEXT NOT NULL,
      recipient_name_en TEXT NOT NULL,
      organization TEXT,
      score_percent INTEGER NOT NULL,
      issued_at TEXT NOT NULL,
      hmac_signature TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REVOKED')),
      revoked_at TEXT,
      revoke_reason TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_certificates_code ON certificates(cert_code);

    CREATE TABLE IF NOT EXISTS security_audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      actor_user_id TEXT,
      target_type TEXT,
      target_id TEXT,
      ip_address TEXT,
      user_agent TEXT,
      metadata_json TEXT,
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_audit_created_at ON security_audit_logs(created_at);

    CREATE TABLE IF NOT EXISTS rate_limit_buckets (
      bucket_key TEXT PRIMARY KEY,
      count INTEGER NOT NULL,
      reset_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS idempotency_keys (
      idem_key TEXT PRIMARY KEY,
      actor_id TEXT NOT NULL,
      request_hash TEXT NOT NULL,
      state TEXT NOT NULL CHECK (state IN ('in_progress', 'succeeded')),
      status_code INTEGER,
      response_json TEXT,
      created_at TEXT NOT NULL
    );
  `);

  // Safe additive column migrations for existing databases
  const cols = db.prepare('PRAGMA table_info(module_progress)').all().map((c) => c.name);
  if (!cols.includes('time_spent_seconds')) {
    db.exec('ALTER TABLE module_progress ADD COLUMN time_spent_seconds INTEGER NOT NULL DEFAULT 0;');
  }
  if (!cols.includes('last_heartbeat_at')) {
    db.exec('ALTER TABLE module_progress ADD COLUMN last_heartbeat_at TEXT;');
  }
  if (!cols.includes('chapters_viewed_json')) {
    db.exec("ALTER TABLE module_progress ADD COLUMN chapters_viewed_json TEXT NOT NULL DEFAULT '[]';");
  }
}
