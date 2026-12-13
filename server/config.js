import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const NODE_ENV = process.env.NODE_ENV || 'development';
const IS_PROD = NODE_ENV === 'production';

function requireSecret(envName, fallbackSeed) {
  const val = (process.env[envName] || '').trim();
  const isPlaceholder =
    !val ||
    val.length < 32 ||
    val.startsWith('replace-with-');

  if (IS_PROD && isPlaceholder) {
    throw new Error(
      `FATAL: ${envName} must be set to a cryptographically strong secret (>= 32 chars) in production.`
    );
  }

  if (isPlaceholder) {
    // Ephemeral dev-only secret (persisted in memory for this process)
    return crypto.createHash('sha256').update(`dev-only:${fallbackSeed}:${process.cwd()}`).digest('hex');
  }
  return val;
}

function detectChromeExecutable() {
  const envPath = (process.env.CHROME_EXECUTABLE_PATH || '').trim();
  if (envPath && fs.existsSync(envPath)) return envPath;

  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

export const config = Object.freeze({
  nodeEnv: NODE_ENV,
  isProd: IS_PROD,
  port: Number(process.env.PORT || 3080),
  appOrigin: (process.env.APP_ORIGIN || `http://localhost:${process.env.PORT || 3080}`).replace(/\/$/, ''),
  publicBaseUrl: (process.env.PUBLIC_BASE_URL || `http://localhost:${process.env.PORT || 3080}`).replace(/\/$/, ''),
  allowedOrigins: new Set(
    [
      (process.env.APP_ORIGIN || `http://localhost:${process.env.PORT || 3080}`).replace(/\/$/, ''),
      ...(IS_PROD ? [] : ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3080', 'http://127.0.0.1:3080']),
    ].filter(Boolean)
  ),

  sessionSecret: requireSecret('SESSION_SECRET', 'session'),
  certHmacSecret: requireSecret('CERT_HMAC_SECRET', 'cert-hmac'),
  internalWebhookSecret: requireSecret('INTERNAL_WEBHOOK_SECRET', 'internal-webhook'),

  sessionCookieName: IS_PROD ? '__Host-rnb_fh_sid' : 'rnb_fh_sid',
  sessionMaxAgeMs: 12 * 60 * 60 * 1000, // 12 hours
  maxLoginFailures: 5,
  lockoutDurationMs: 15 * 60 * 1000, // 15 minutes

  databasePath: path.resolve(process.cwd(), process.env.DATABASE_PATH || './data/food_handler.sqlite'),
  uploadsDir: path.resolve(process.cwd(), process.env.UPLOADS_DIR || './data/uploads'),

  courseFeeThb: Number(process.env.COURSE_FEE_THB || 500),
  passingScorePercent: Number(process.env.PASSING_SCORE_PERCENT || 85),
  examQuestionCount: 20,
  courseTotalHours: 5,
  moduleMinStudySeconds: Number(process.env.MODULE_MIN_STUDY_SECONDS ?? 3600), // 60 min/module x 5 = 5 hours
  examRetakeCooldownMs: Number(process.env.EXAM_RETAKE_COOLDOWN_HOURS ?? 6) * 60 * 60 * 1000, // 6 hours

  bank: Object.freeze({
    bankName: process.env.BANK_NAME || 'ธนาคารไทยพาณิชย์ (SCB)',
    accountName: process.env.BANK_ACCOUNT_NAME || 'R&B Transolution',
    accountNumber: process.env.BANK_ACCOUNT_NUMBER || 'กรุณาตั้งค่าเลขที่บัญชีใน .env (BANK_ACCOUNT_NUMBER)',
    promptPayId: (process.env.PROMPTPAY_ID || '0614107730').trim(),
  }),

  line: Object.freeze({
    oaId: process.env.LINE_OA_ID || '@rnbtransolution',
    addUrl: process.env.LINE_OA_ADD_URL || 'https://lin.ee/482bqDUr',
    channelSecret: (process.env.LINE_CHANNEL_SECRET || '').trim(),
    channelAccessToken: (process.env.LINE_CHANNEL_ACCESS_TOKEN || '').trim(),
  }),

  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  autoApproveVerifiedSlips: process.env.AUTO_APPROVE_VERIFIED_SLIPS === 'true',

  chromeExecutablePath: detectChromeExecutable(),
});
