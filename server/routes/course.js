import express from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { config } from '../config.js';
import { getDb } from '../db/database.js';
import { CURRICULUM_MODULES, getPublicCurriculum } from '../data/curriculum.js';
import { QUESTION_BANK, QUESTION_MAP } from '../data/questionBank.js';
import { createRateLimiter, requireAuth, requireCsrf } from '../middleware/security.js';
import { writeAuditLog } from '../services/security.js';

const router = express.Router();

const examLimiter = createRateLimiter({
  keyPrefix: 'exam',
  windowMs: 15 * 60 * 1000,
  maxRequests: 30,
  message: 'Too many exam requests. Please wait a moment.',
});

const heartbeatLimiter = createRateLimiter({
  keyPrefix: 'study-heartbeat',
  windowMs: 60 * 1000,
  maxRequests: 12,
  message: 'Study progress heartbeats are too frequent.',
});

const MODULE_MAP = new Map(CURRICULUM_MODULES.map((m) => [m.id, m]));

function cryptoShuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildBalancedExam() {
  const selectedIds = [];
  const perModule = Math.floor(config.examQuestionCount / CURRICULUM_MODULES.length);
  for (const mod of CURRICULUM_MODULES) {
    const pool = QUESTION_BANK.filter((q) => q.moduleId === mod.id);
    const picked = cryptoShuffle(pool).slice(0, perModule);
    selectedIds.push(...picked.map((q) => q.id));
  }
  const questionOrder = cryptoShuffle(selectedIds);
  const optionMaps = {};
  for (const qId of questionOrder) {
    optionMaps[qId] = cryptoShuffle([0, 1, 2, 3]);
  }
  return { questionOrder, optionMaps };
}

function serializeAttemptQuestions(questionOrder, optionMaps) {
  return questionOrder.map((qId, idx) => {
    const q = QUESTION_MAP.get(qId);
    const perm = optionMaps[qId];
    return {
      index: idx + 1,
      id: q.id,
      moduleId: q.moduleId,
      questionTh: q.questionTh,
      questionEn: q.questionEn,
      optionsTh: perm.map((origIdx) => q.optionsTh[origIdx]),
      optionsEn: perm.map((origIdx) => q.optionsEn[origIdx]),
    };
  });
}

function parseChaptersViewed(jsonStr) {
  try {
    const parsed = JSON.parse(jsonStr || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * Compute whether learner is under the mandatory 6-hour retake cooldown after a failed attempt.
 */
function computeRetakeCooldown(submittedAttempts) {
  if (!submittedAttempts || submittedAttempts.length === 0) {
    return { cooldownActive: false, nextRetakeAt: null, cooldownRemainingSeconds: 0 };
  }
  // If user has already passed, no fail cooldown applies
  if (submittedAttempts.some((a) => a.passed === 1)) {
    return { cooldownActive: false, nextRetakeAt: null, cooldownRemainingSeconds: 0 };
  }
  const latest = submittedAttempts[0]; // ordered DESC by submitted_at/started_at
  if (latest.passed === 0 && latest.submitted_at) {
    const submittedMs = new Date(latest.submitted_at).getTime();
    const eligibleMs = submittedMs + config.examRetakeCooldownMs;
    const nowMs = Date.now();
    if (eligibleMs > nowMs) {
      return {
        cooldownActive: true,
        nextRetakeAt: new Date(eligibleMs).toISOString(),
        cooldownRemainingSeconds: Math.ceil((eligibleMs - nowMs) / 1000),
      };
    }
  }
  return { cooldownActive: false, nextRetakeAt: null, cooldownRemainingSeconds: 0 };
}

router.get('/curriculum', (_req, res) => {
  return res.json(getPublicCurriculum());
});

router.get('/overview', requireAuth, (req, res) => {
  const db = getDb();
  const userId = req.user.id;
  const minSecPerMod = config.moduleMinStudySeconds;

  const progressRows = db
    .prepare(
      `SELECT module_id, time_spent_seconds, chapters_viewed_json, knowledge_check_passed, completed_at
       FROM module_progress WHERE user_id = ?`
    )
    .all(userId);
  const progressMap = new Map(progressRows.map((r) => [r.module_id, r]));

  const moduleProgress = {};
  const completedModuleIds = [];
  let totalStudySeconds = 0;

  for (const mod of CURRICULUM_MODULES) {
    const row = progressMap.get(mod.id);
    const spent = Number(row?.time_spent_seconds || 0);
    const chaptersViewed = parseChaptersViewed(row?.chapters_viewed_json);
    const kcPassed = row?.knowledge_check_passed === 1;
    const timeMet = spent >= minSecPerMod;
    const chaptersMet = mod.chapters.every((ch) => chaptersViewed.includes(ch.id));
    const isCompleted = kcPassed && timeMet;

    if (isCompleted) completedModuleIds.push(mod.id);
    totalStudySeconds += Math.min(spent, minSecPerMod);

    moduleProgress[mod.id] = {
      moduleId: mod.id,
      timeSpentSeconds: spent,
      requiredSeconds: minSecPerMod,
      timeMet,
      chaptersViewed,
      totalChapters: mod.chapters.length,
      chaptersMet,
      knowledgeCheckPassed: kcPassed,
      completed: isCompleted,
      completedAt: row?.completed_at || null,
    };
  }

  const allModulesCompleted = CURRICULUM_MODULES.every((m) => completedModuleIds.includes(m.id));
  const requiredTotalStudySeconds = minSecPerMod * CURRICULUM_MODULES.length;

  const attempts = db
    .prepare(
      `SELECT id, correct_count, total_questions, score_percent, passed, status, started_at, submitted_at
       FROM exam_attempts
       WHERE user_id = ?
       ORDER BY COALESCE(submitted_at, started_at) DESC
       LIMIT 20`
    )
    .all(userId);

  const submittedAttempts = attempts.filter((a) => a.status === 'SUBMITTED');
  const bestPassedAttempt = submittedAttempts.find((a) => a.passed === 1) || null;
  const bestScorePercent = submittedAttempts.reduce(
    (max, a) => Math.max(max, Number(a.score_percent || 0)),
    0
  );
  const activeAttempt = attempts.find((a) => a.status === 'IN_PROGRESS') || null;
  const cooldown = computeRetakeCooldown(submittedAttempts);

  const payment = db
    .prepare(
      `SELECT id, payment_ref, amount_thb, status, bank_name, transfer_amount,
              transfer_datetime, submitted_at, verified_at, rejection_reason
       FROM payments WHERE user_id = ?`
    )
    .get(userId);

  const certificate = db
    .prepare(
      `SELECT cert_code, score_percent, issued_at, status
       FROM certificates WHERE user_id = ?`
    )
    .get(userId);

  const examPassed = Boolean(bestPassedAttempt);
  const paymentVerified = payment?.status === 'VERIFIED';
  const canDownloadCertificate =
    examPassed && paymentVerified && (!certificate || certificate.status === 'ACTIVE');

  return res.json({
    ...getPublicCurriculum(),
    passingScorePercent: config.passingScorePercent,
    courseFeeThb: config.courseFeeThb,
    progress: {
      completedModuleIds,
      completedCount: completedModuleIds.length,
      totalModules: CURRICULUM_MODULES.length,
      allModulesCompleted,
      totalStudySeconds,
      requiredTotalStudySeconds,
      requiredSecondsPerModule: minSecPerMod,
      modules: moduleProgress,
    },
    exam: {
      eligible: allModulesCompleted && !cooldown.cooldownActive,
      allModulesCompleted,
      passed: examPassed,
      bestScorePercent,
      passingScorePercent: config.passingScorePercent,
      retakeCooldownHours: Math.round(config.examRetakeCooldownMs / (60 * 60 * 1000)),
      cooldownActive: cooldown.cooldownActive,
      nextRetakeAt: cooldown.nextRetakeAt,
      cooldownRemainingSeconds: cooldown.cooldownRemainingSeconds,
      activeAttemptId: activeAttempt ? activeAttempt.id : null,
      attempts: submittedAttempts.map((a) => ({
        id: a.id,
        correctCount: a.correct_count,
        totalQuestions: a.total_questions,
        scorePercent: a.score_percent,
        passed: a.passed === 1,
        submittedAt: a.submitted_at,
      })),
    },
    payment: payment
      ? {
          paymentRef: payment.payment_ref,
          amountThb: payment.amount_thb,
          status: payment.status,
          bankName: payment.bank_name,
          transferAmount: payment.transfer_amount,
          transferDatetime: payment.transfer_datetime,
          submittedAt: payment.submitted_at,
          verifiedAt: payment.verified_at,
          rejectionReason: payment.rejection_reason,
        }
      : null,
    certificate: {
      canDownload: canDownloadCertificate,
      certCode: certificate?.cert_code || null,
      issuedAt: certificate?.issued_at || null,
      status: certificate?.status || null,
      blockReason: !examPassed
        ? 'EXAM_NOT_PASSED'
        : !paymentVerified
          ? 'PAYMENT_REQUIRED'
          : certificate?.status === 'REVOKED'
            ? 'CERTIFICATE_REVOKED'
            : null,
    },
  });
});

const heartbeatSchema = z.object({
  chapterId: z.string().trim().min(1).max(40),
  activeSeconds: z.number().int().min(0).max(35).default(0),
});

/**
 * Server-verified active study time & chapter tracker (anti-cheat).
 * Strictly caps time increment by real elapsed wall-clock seconds since last_heartbeat_at
 * so clients cannot fast-forward the 4-hour training duration.
 */
router.post('/modules/:moduleId/heartbeat', requireAuth, requireCsrf, heartbeatLimiter, (req, res) => {
  const mod = MODULE_MAP.get(req.params.moduleId);
  if (!mod) {
    return res.status(404).json({
      error: { code: 'MODULE_NOT_FOUND', message: 'Training module not found.' },
    });
  }

  const parsed = heartbeatSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({
      error: { code: 'VALIDATION_ERROR', message: 'Invalid study heartbeat payload.' },
    });
  }

  const validChapter = mod.chapters.some((c) => c.id === parsed.data.chapterId);
  if (!validChapter) {
    return res.status(422).json({
      error: { code: 'INVALID_CHAPTER', message: 'Chapter does not belong to this module.' },
    });
  }

  const db = getDb();
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  const existing = db
    .prepare(
      `SELECT time_spent_seconds, last_heartbeat_at, chapters_viewed_json
       FROM module_progress WHERE user_id = ? AND module_id = ?`
    )
    .get(req.user.id, mod.id);

  if (!existing) {
    const viewed = [parsed.data.chapterId];
    // Initial heartbeat starts the clock cleanly (max 5s initial credit)
    const initialSec = Math.min(5, parsed.data.activeSeconds);
    db.prepare(
      `INSERT INTO module_progress (user_id, module_id, time_spent_seconds, last_heartbeat_at, chapters_viewed_json, knowledge_check_passed)
       VALUES (?, ?, ?, ?, ?, 0)`
    ).run(req.user.id, mod.id, initialSec, nowIso, JSON.stringify(viewed));

    return res.json({
      moduleId: mod.id,
      timeSpentSeconds: initialSec,
      requiredSeconds: config.moduleMinStudySeconds,
      timeMet: initialSec >= config.moduleMinStudySeconds,
      chaptersViewed: viewed,
    });
  }

  const viewedSet = new Set(parseChaptersViewed(existing.chapters_viewed_json));
  viewedSet.add(parsed.data.chapterId);
  const viewed = Array.from(viewedSet);

  let deltaSec = 0;
  if (existing.last_heartbeat_at) {
    const elapsedSec = Math.max(0, Math.floor((nowMs - new Date(existing.last_heartbeat_at).getTime()) / 1000));
    // Clamp increment strictly to real wall-clock elapsed time (and max 35s per heartbeat window)
    deltaSec = Math.min(parsed.data.activeSeconds, elapsedSec, 35);
  } else {
    deltaSec = Math.min(5, parsed.data.activeSeconds);
  }

  const nextSpent = Number(existing.time_spent_seconds || 0) + deltaSec;
  db.prepare(
    `UPDATE module_progress
     SET time_spent_seconds = ?, last_heartbeat_at = ?, chapters_viewed_json = ?
     WHERE user_id = ? AND module_id = ?`
  ).run(nextSpent, nowIso, JSON.stringify(viewed), req.user.id, mod.id);

  return res.json({
    moduleId: mod.id,
    timeSpentSeconds: nextSpent,
    requiredSeconds: config.moduleMinStudySeconds,
    timeMet: nextSpent >= config.moduleMinStudySeconds,
    chaptersViewed: viewed,
  });
});

const moduleCompleteSchema = z.object({
  selectedOptionIndex: z.number().int().min(0).max(3),
});

router.post('/modules/:moduleId/complete', requireAuth, requireCsrf, (req, res) => {
  const mod = MODULE_MAP.get(req.params.moduleId);
  if (!mod) {
    return res.status(404).json({
      error: { code: 'MODULE_NOT_FOUND', message: 'Training module not found.' },
    });
  }

  const parsed = moduleCompleteSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({
      error: { code: 'VALIDATION_ERROR', message: 'Please select an answer for the module knowledge check.' },
    });
  }

  const db = getDb();
  const row = db
    .prepare(
      `SELECT time_spent_seconds, chapters_viewed_json FROM module_progress WHERE user_id = ? AND module_id = ?`
    )
    .get(req.user.id, mod.id);

  const spent = Number(row?.time_spent_seconds || 0);
  const viewed = parseChaptersViewed(row?.chapters_viewed_json);
  const allChaptersViewed = mod.chapters.every((ch) => viewed.includes(ch.id));

  if (!allChaptersViewed) {
    return res.status(403).json({
      error: {
        code: 'CHAPTERS_INCOMPLETE',
        message: 'Please review all 4 visual chapters in this module before submitting the knowledge check.',
      },
    });
  }

  if (spent < config.moduleMinStudySeconds) {
    const remainingMin = Math.ceil((config.moduleMinStudySeconds - spent) / 60);
    return res.status(403).json({
      error: {
        code: 'STUDY_TIME_NOT_MET',
        message: `Minimum 60-minute study requirement not yet reached (${remainingMin} min remaining for this module).`,
        details: {
          timeSpentSeconds: spent,
          requiredSeconds: config.moduleMinStudySeconds,
          remainingSeconds: config.moduleMinStudySeconds - spent,
        },
      },
    });
  }

  const isCorrect = parsed.data.selectedOptionIndex === mod.knowledgeCheck.correctIndex;
  if (!isCorrect) {
    return res.status(200).json({
      correct: false,
      completed: false,
      messageTh: 'คำตอบยังไม่ถูกต้อง กรุณาทบทวนอินโฟกราฟิกและเนื้อหาบทเรียนแล้วลองใหม่อีกครั้ง',
      messageEn: 'Not quite right. Please review the infographics and chapter highlights and try again.',
    });
  }

  const nowIso = new Date().toISOString();
  db.prepare(
    `UPDATE module_progress
     SET knowledge_check_passed = 1, completed_at = ?
     WHERE user_id = ? AND module_id = ?`
  ).run(nowIso, req.user.id, mod.id);

  writeAuditLog({
    eventType: 'MODULE_COMPLETED',
    actorUserId: req.user.id,
    targetType: 'module',
    targetId: mod.id,
    req,
    metadata: { timeSpentSeconds: spent },
  });

  const completedRows = db
    .prepare(
      `SELECT module_id FROM module_progress
       WHERE user_id = ? AND knowledge_check_passed = 1 AND time_spent_seconds >= ?`
    )
    .all(req.user.id, config.moduleMinStudySeconds);

  return res.json({
    correct: true,
    completed: true,
    completedModuleIds: completedRows.map((r) => r.module_id),
    allModulesCompleted: completedRows.length >= CURRICULUM_MODULES.length,
  });
});

router.post('/exam/start', requireAuth, requireCsrf, examLimiter, (req, res) => {
  const db = getDb();
  const userId = req.user.id;

  const completedRows = db
    .prepare(
      `SELECT module_id FROM module_progress
       WHERE user_id = ? AND knowledge_check_passed = 1 AND time_spent_seconds >= ?`
    )
    .all(userId, config.moduleMinStudySeconds);
  const completedSet = new Set(completedRows.map((r) => r.module_id));
  const allCompleted = CURRICULUM_MODULES.every((m) => completedSet.has(m.id));

  if (!allCompleted) {
    return res.status(403).json({
      error: {
        code: 'MODULES_INCOMPLETE',
        message: `You must complete all ${CURRICULUM_MODULES.length} modules (${config.courseTotalHours} hours accredited study) before starting the final assessment.`,
      },
    });
  }

  // Enforce 6-hour retake cooldown after a failed attempt
  const submittedAttempts = db
    .prepare(
      `SELECT id, passed, submitted_at FROM exam_attempts
       WHERE user_id = ? AND status = 'SUBMITTED'
       ORDER BY submitted_at DESC LIMIT 10`
    )
    .all(userId);
  const cooldown = computeRetakeCooldown(submittedAttempts);
  if (cooldown.cooldownActive) {
    res.setHeader('Retry-After', String(cooldown.cooldownRemainingSeconds));
    return res.status(429).json({
      error: {
        code: 'EXAM_COOLDOWN_ACTIVE',
        message: `You may retake the assessment after the 6-hour review cooldown ends (${cooldown.nextRetakeAt}).`,
        details: {
          nextRetakeAt: cooldown.nextRetakeAt,
          cooldownRemainingSeconds: cooldown.cooldownRemainingSeconds,
        },
      },
    });
  }

  const existing = db
    .prepare(
      `SELECT id, question_order_json, option_maps_json, started_at
       FROM exam_attempts
       WHERE user_id = ? AND status = 'IN_PROGRESS'
       ORDER BY started_at DESC LIMIT 1`
    )
    .get(userId);

  if (existing) {
    const questionOrder = JSON.parse(existing.question_order_json);
    const optionMaps = JSON.parse(existing.option_maps_json);
    return res.json({
      attemptId: existing.id,
      startedAt: existing.started_at,
      passingScorePercent: config.passingScorePercent,
      totalQuestions: questionOrder.length,
      questions: serializeAttemptQuestions(questionOrder, optionMaps),
    });
  }

  const { questionOrder, optionMaps } = buildBalancedExam();
  const attemptId = crypto.randomUUID();
  const nowIso = new Date().toISOString();

  db.prepare(
    `INSERT INTO exam_attempts (
       id, user_id, question_order_json, option_maps_json, total_questions, status, started_at
     ) VALUES (?, ?, ?, ?, ?, 'IN_PROGRESS', ?)`
  ).run(
    attemptId,
    userId,
    JSON.stringify(questionOrder),
    JSON.stringify(optionMaps),
    questionOrder.length,
    nowIso
  );

  writeAuditLog({
    eventType: 'EXAM_STARTED',
    actorUserId: userId,
    targetType: 'exam_attempt',
    targetId: attemptId,
    req,
  });

  return res.status(201).json({
    attemptId,
    startedAt: nowIso,
    passingScorePercent: config.passingScorePercent,
    totalQuestions: questionOrder.length,
    questions: serializeAttemptQuestions(questionOrder, optionMaps),
  });
});

const submitExamSchema = z.object({
  answers: z.record(z.string().max(40), z.number().int().min(0).max(3)),
});

router.post('/exam/:attemptId/submit', requireAuth, requireCsrf, examLimiter, (req, res) => {
  const parsed = submitExamSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(422).json({
      error: { code: 'VALIDATION_ERROR', message: 'Invalid exam answer payload.' },
    });
  }

  const db = getDb();
  const attempt = db
    .prepare(
      `SELECT id, user_id, question_order_json, option_maps_json, total_questions, status
       FROM exam_attempts WHERE id = ?`
    )
    .get(req.params.attemptId);

  if (!attempt || attempt.user_id !== req.user.id) {
    return res.status(404).json({
      error: { code: 'ATTEMPT_NOT_FOUND', message: 'Exam attempt not found.' },
    });
  }

  if (attempt.status === 'SUBMITTED') {
    return res.status(409).json({
      error: {
        code: 'ATTEMPT_ALREADY_SUBMITTED',
        message: 'This exam attempt has already been graded.',
      },
    });
  }

  const questionOrder = JSON.parse(attempt.question_order_json);
  const optionMaps = JSON.parse(attempt.option_maps_json);
  const answers = parsed.data.answers;

  const missingCount = questionOrder.filter((qId) => answers[qId] === undefined).length;
  if (missingCount > 0) {
    return res.status(422).json({
      error: {
        code: 'INCOMPLETE_EXAM',
        message: `Please answer all ${questionOrder.length} questions before submitting (${missingCount} unanswered).`,
      },
    });
  }

  let correctCount = 0;
  const moduleBreakdown = {};
  for (const mod of CURRICULUM_MODULES) {
    moduleBreakdown[mod.id] = {
      moduleId: mod.id,
      titleTh: mod.titleTh,
      titleEn: mod.titleEn,
      correct: 0,
      total: 0,
    };
  }

  for (const qId of questionOrder) {
    const q = QUESTION_MAP.get(qId);
    const perm = optionMaps[qId];
    const displayedChoice = answers[qId];
    const originalChoice = perm[displayedChoice];
    const isCorrect = originalChoice === q.correctIndex;

    moduleBreakdown[q.moduleId].total += 1;
    if (isCorrect) {
      correctCount += 1;
      moduleBreakdown[q.moduleId].correct += 1;
    }
  }

  const totalQuestions = questionOrder.length;
  const scorePercent = Math.round((correctCount / totalQuestions) * 100);
  const passed = scorePercent >= config.passingScorePercent;
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const nextRetakeAt = passed ? null : new Date(nowMs + config.examRetakeCooldownMs).toISOString();

  db.prepare(
    `UPDATE exam_attempts
     SET answers_json = ?, correct_count = ?, score_percent = ?, passed = ?, status = 'SUBMITTED', submitted_at = ?
     WHERE id = ? AND status = 'IN_PROGRESS'`
  ).run(JSON.stringify(answers), correctCount, scorePercent, passed ? 1 : 0, nowIso, attempt.id);

  writeAuditLog({
    eventType: passed ? 'EXAM_PASSED' : 'EXAM_FAILED',
    actorUserId: req.user.id,
    targetType: 'exam_attempt',
    targetId: attempt.id,
    req,
    metadata: {
      correctCount,
      totalQuestions,
      scorePercent,
      passingScorePercent: config.passingScorePercent,
      nextRetakeAt,
    },
  });

  const payment = db
    .prepare('SELECT status, payment_ref FROM payments WHERE user_id = ?')
    .get(req.user.id);

  return res.json({
    attemptId: attempt.id,
    correctCount,
    totalQuestions,
    scorePercent,
    passingScorePercent: config.passingScorePercent,
    passed,
    submittedAt: nowIso,
    nextRetakeAt,
    cooldownHours: passed ? 0 : Math.round(config.examRetakeCooldownMs / (60 * 60 * 1000)),
    moduleBreakdown: Object.values(moduleBreakdown),
    paymentStatus: payment?.status || 'UNPAID',
    canDownloadCertificate: passed && payment?.status === 'VERIFIED',
  });
});

export default router;
