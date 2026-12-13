import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  CreditCard,
  Lock,
  RotateCcw,
} from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useLang } from '../context/LangContext.jsx';

function formatCountdown(totalSec) {
  const safe = Math.max(0, Math.floor(totalSec || 0));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function ExamPage({ overview, onRefreshOverview, onGoToPayment, onGoToCertificate, onGoToLearn }) {
  const { lang, t } = useLang();
  const examInfo = overview.exam || {};
  const moduleCount = overview.progress?.totalModules || overview.modules?.length || 5;
  const totalHours = overview.course?.totalHours || moduleCount;
  const allModulesCompleted = Boolean(examInfo.allModulesCompleted ?? overview.progress?.allModulesCompleted);

  const [session, setSession] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [cooldownLeft, setCooldownLeft] = useState(examInfo.cooldownRemainingSeconds || 0);

  useEffect(() => {
    setCooldownLeft(examInfo.cooldownRemainingSeconds || 0);
  }, [examInfo.cooldownRemainingSeconds, examInfo.nextRetakeAt]);

  useEffect(() => {
    if (cooldownLeft <= 0) return undefined;
    const id = setInterval(() => {
      setCooldownLeft((prev) => {
        if (prev <= 1) {
          onRefreshOverview();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [cooldownLeft > 0]);

  const cooldownActive = cooldownLeft > 0 && !examInfo.passed;

  const handleStartExam = async () => {
    setErrorMsg('');
    setResult(null);
    setLoading(true);
    try {
      const data = await apiFetch('/api/course/exam/start', { method: 'POST' });
      setSession(data);
      setCurrentIdx(0);
      setAnswers({});
    } catch (err) {
      setErrorMsg(err.message);
      if (err.code === 'EXAM_COOLDOWN_ACTIVE' && err.details?.cooldownRemainingSeconds) {
        setCooldownLeft(err.details.cooldownRemainingSeconds);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitExam = async () => {
    if (!session) return;
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await apiFetch(`/api/course/exam/${session.attemptId}/submit`, {
        method: 'POST',
        body: { answers },
      });
      setResult(res);
      setSession(null);
      await onRefreshOverview();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!allModulesCompleted) {
    const spentMin = Math.floor((overview.progress?.totalStudySeconds || 0) / 60);
    const reqMin = Math.floor((overview.progress?.requiredTotalStudySeconds || totalHours * 3600) / 60);
    return (
      <div className="card card-terracotta">
        <div className="kicker">{t('แบบทดสอบหลังเรียนยังไม่ปลดล็อก', 'FINAL ASSESSMENT LOCKED')}</div>
        <h1 style={{ fontSize: '1.45rem', color: 'var(--teal-dark)', marginBottom: '0.5rem' }}>
          {t(`กรุณาเรียนให้ครบ ${totalHours} ชั่วโมง และผ่านคำถามทบทวนทั้ง ${moduleCount} บทเรียนก่อน`, `Complete All ${totalHours} Hours (${moduleCount} Modules) First`)}
        </h1>
        <p style={{ color: 'var(--soft)', marginBottom: '1.25rem' }}>
          {t(
            `ขณะนี้คุณเรียนจบแล้ว ${overview.progress?.completedCount || 0} จาก ${moduleCount} บทเรียน (เวลาเรียนสะสม ${spentMin} / ${reqMin} นาที) ระบบจะปลดล็อกข้อสอบมาตรฐาน (20 ข้อ เกณฑ์ผ่าน 85%) ทันทีเมื่อเรียนครบเกณฑ์ ${totalHours} ชั่วโมง`,
            `You have completed ${overview.progress?.completedCount || 0} of ${moduleCount} modules (${spentMin} / ${reqMin} accredited minutes). The 20-question standardized exam (85% minimum pass) unlocks automatically once all ${totalHours} hours are completed.`
          )}
        </p>
        <button type="button" className="btn btn-primary" onClick={onGoToLearn}>
          <BookOpen size={15} />
          <span>{t('กลับไปที่ห้องเรียนมัลติมีเดีย', 'Return to Learning Studio')}</span>
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="kicker">{t('การประเมินผลมาตรฐานฝั่งเซิร์ฟเวอร์', 'SERVER-GRADED FINAL ASSESSMENT')}</div>
          <h1>{t('แบบทดสอบหลักสูตรผู้สัมผัสอาหาร', 'Food Handler Final Assessment')}</h1>
          <p>
            {t(
              `ข้อสอบปรนัย 20 ข้อ สุ่มลำดับข้อและตัวเลือกจากคลังข้อสอบทั้ง ${moduleCount} หมวด เกณฑ์สอบผ่านขั้นต่ำ 85% (17/20 ข้อ) หากสอบไม่ผ่านสามารถทบทวนบทเรียนและสอบใหม่ได้ในอีก 6 ชั่วโมง`,
              `20 randomized multiple-choice questions balanced across all ${moduleCount} modules. Minimum passing score is 85% (17/20). If unsuccessful, you may retake the exam after a 6-hour review cooldown.`
            )}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {examInfo.passed ? (
            <span className="badge badge-success">
              <CheckCircle2 size={14} />
              {t(`สอบผ่านแล้ว (สูงสุด ${examInfo.bestScorePercent}%)`, `Passed (Best: ${examInfo.bestScorePercent}%)`)}
            </span>
          ) : (
            <span className="badge badge-teal">
              {t(`เกณฑ์ผ่านขั้นต่ำ ${examInfo.passingScorePercent || 85}%`, `Passing Score: ${examInfo.passingScorePercent || 85}%`)}
            </span>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="alert alert-danger" role="alert">
          <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 6-Hour Mandatory Cooldown Banner after failed attempt */}
      {cooldownActive && !session && (
        <div className="cooldown-banner" role="status">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <div className="cooldown-icon">
              <Clock size={24} />
            </div>
            <div>
              <div className="kicker" style={{ marginBottom: 2 }}>
                {t('ช่วงพักทบทวน 6 ชั่วโมงหลังสอบไม่ผ่าน', '6-HOUR REVIEW COOLDOWN ACTIVE')}
              </div>
              <h2 style={{ fontSize: '1.15rem', color: 'var(--ink)' }}>
                {t('คุณสามารถทำแบบทดสอบใหม่ได้อีกครั้งในอีก:', 'Next exam attempt unlocks in:')}
              </h2>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.86rem', color: 'var(--soft)' }}>
                {t(
                  'ระหว่างรอครบ 6 ชั่วโมง ขอแนะนำให้กลับไปทบทวนอินโฟกราฟิกและเสียงบรรยายในหมวดที่คะแนนยังไม่ถึงเกณฑ์',
                  'Use this 6-hour review window to revisit the interactive infographics and audio briefings for modules you missed.'
                )}
              </p>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div className="mono cooldown-timer">{formatCountdown(cooldownLeft)}</div>
            <button type="button" className="btn btn-secondary btn-sm" style={{ marginTop: 8 }} onClick={onGoToLearn}>
              <BookOpen size={14} />
              <span>{t('ทบทวนบทเรียนอินโฟกราฟิก', 'Review Learning Modules')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Exam Results View */}
      {result && (
        <div className={`card ${result.passed ? 'card-accent' : 'card-terracotta'}`} style={{ marginBottom: '1.5rem' }}>
          <div className="kicker">
            {result.passed
              ? t('ผลการประเมิน: สอบผ่านเกณฑ์', 'RESULT: PASSED')
              : t('ผลการประเมิน: ยังไม่ถึงเกณฑ์ 85% (สอบใหม่ได้ในอีก 6 ชม.)', 'RESULT: BELOW 85% (6-HR RETAKE COOLDOWN)')}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '2rem', color: result.passed ? 'var(--success)' : 'var(--terracotta)' }}>
                {result.scorePercent}% ({result.correctCount}/{result.totalQuestions})
              </h2>
              <p style={{ margin: '0.35rem 0 0', color: 'var(--text)' }}>
                {result.passed
                  ? t(
                      'ยินดีด้วย คุณสอบผ่านเกณฑ์ขั้นต่ำ 85% เรียบร้อยแล้ว ขั้นตอนถัดไปคือการยืนยันการชำระเงินผ่าน LINE OA เพื่อดาวน์โหลดใบประกาศนียบัตร',
                      'Congratulations. You met the 85% passing standard. Next step: verify your bank transfer via LINE OA to unlock your PDF certificate.'
                    )
                  : t(
                      'คะแนนยังไม่ถึงเกณฑ์ขั้นต่ำ 85% ระบบจะเปิดให้สอบใหม่ได้อีกครั้งในอีก 6 ชั่วโมง กรุณาทบทวนหมวดที่คะแนนยังน้อยด้านล่าง',
                      'Your score is below the required 85% threshold. A 6-hour study cooldown is now active—review the modules below before your next attempt.'
                    )}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              {result.passed ? (
                result.canDownloadCertificate ? (
                  <button type="button" className="btn btn-primary" onClick={onGoToCertificate}>
                    <Award size={16} />
                    <span>{t('ดาวน์โหลดใบประกาศนียบัตร', 'Download Certificate')}</span>
                  </button>
                ) : (
                  <button type="button" className="btn btn-accent" onClick={onGoToPayment}>
                    <CreditCard size={16} />
                    <span>{t('ชำระเงินและส่งสลิปทาง LINE OA', 'Proceed to Bank Transfer & LINE OA')}</span>
                  </button>
                )
              ) : (
                <button type="button" className="btn btn-secondary" onClick={onGoToLearn}>
                  <BookOpen size={16} />
                  <span>{t('กลับไปทบทวนบทเรียน', 'Review Modules Now')}</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid-4" style={{ marginTop: '1.25rem' }}>
            {result.moduleBreakdown.map((m) => (
              <div className="metric-tile" key={m.moduleId}>
                <strong>
                  {m.correct}/{m.total}
                </strong>
                <span>{lang === 'th' ? m.titleTh : m.titleEn}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Active Exam Session */}
      {session ? (
        <div className="course-layout">
          <aside className="card" style={{ padding: '1rem' }}>
            <h2 style={{ fontSize: '0.92rem', color: 'var(--teal-dark)', marginBottom: '0.6rem' }}>
              {t('ผังข้อสอบ', 'Question Navigator')} ({Object.keys(answers).length}/{session.totalQuestions})
            </h2>
            <div className="question-palette">
              {session.questions.map((q, idx) => (
                <button
                  key={q.id}
                  type="button"
                  className={`palette-cell ${idx === currentIdx ? 'current' : answers[q.id] !== undefined ? 'answered' : ''}`}
                  onClick={() => setCurrentIdx(idx)}
                  aria-label={`Question ${idx + 1}`}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <div style={{ marginTop: '1.25rem', paddingTop: '1rem', borderTop: '1px solid var(--line)' }}>
              <button
                type="button"
                className="btn btn-accent"
                style={{ width: '100%' }}
                disabled={loading || Object.keys(answers).length < session.totalQuestions}
                onClick={handleSubmitExam}
              >
                <ClipboardCheck size={16} />
                <span>
                  {loading
                    ? t('กำลังตรวจคะแนน...', 'Grading...')
                    : t('ส่งข้อสอบเพื่อตรวจผล', 'Submit Final Exam')}
                </span>
              </button>
            </div>
          </aside>

          <section className="card card-accent">
            {(() => {
              const q = session.questions[currentIdx];
              const opts = lang === 'th' ? q.optionsTh : q.optionsEn;
              return (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <span className="kicker" style={{ marginBottom: 0 }}>
                      {t(`ข้อที่ ${currentIdx + 1} จาก ${session.totalQuestions}`, `QUESTION ${currentIdx + 1} OF ${session.totalQuestions}`)}
                    </span>
                    <span className="badge badge-teal">
                      <Lock size={12} />
                      {t('ตรวจคะแนนฝั่งเซิร์ฟเวอร์', 'Server-Side Graded')}
                    </span>
                  </div>

                  <h2 style={{ fontSize: '1.2rem', color: 'var(--ink)', marginBottom: '1rem' }}>
                    {lang === 'th' ? q.questionTh : q.questionEn}
                  </h2>

                  <div className="option-list" role="radiogroup">
                    {opts.map((opt, oIdx) => (
                      <button
                        key={oIdx}
                        type="button"
                        role="radio"
                        aria-checked={answers[q.id] === oIdx}
                        className={`option-btn ${answers[q.id] === oIdx ? 'selected' : ''}`}
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                      >
                        <span className="option-letter">{String.fromCharCode(65 + oIdx)}</span>
                        <span>{opt}</span>
                      </button>
                    ))}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.25rem' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={currentIdx === 0}
                      onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    >
                      {t('ข้อก่อนหน้า', 'Previous')}
                    </button>

                    {currentIdx < session.questions.length - 1 ? (
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setCurrentIdx((i) => Math.min(session.questions.length - 1, i + 1))}
                      >
                        {t('ข้อถัดไป', 'Next Question')}
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-accent"
                        disabled={loading || Object.keys(answers).length < session.totalQuestions}
                        onClick={handleSubmitExam}
                      >
                        {t('ส่งข้อสอบ', 'Submit Exam')}
                      </button>
                    )}
                  </div>
                </>
              );
            })()}
          </section>
        </div>
      ) : (
        <div className="grid-2">
          <div className="card card-accent">
            <h2 style={{ fontSize: '1.15rem', color: 'var(--teal-dark)', marginBottom: '0.5rem' }}>
              {t('ระเบียบการทำแบบทดสอบ', 'Assessment Rules')}
            </h2>
            <ul className="lesson-points" style={{ marginBottom: '1.25rem' }}>
              <li>{t(`จำนวนข้อสอบ 20 ข้อ ครอบคลุมทั้ง ${moduleCount} บทเรียนหลัก (บทละ ${Math.floor(20 / moduleCount)} ข้อ)`, `20 balanced questions covering all ${moduleCount} modules (${Math.floor(20 / moduleCount)} per module)`)}</li>
              <li>{t('เกณฑ์สอบผ่านขั้นต่ำ 85% (ตอบถูกอย่างน้อย 17 จาก 20 ข้อ)', 'Minimum passing score: 85% (at least 17 of 20 correct)')}</li>
              <li>{t('ข้อสอบและตัวเลือกสุ่มใหม่ทุกรอบ และตรวจคะแนนบนเซิร์ฟเวอร์เท่านั้น', 'Questions and options are cryptographically shuffled and graded server-side')}</li>
              <li>{t('หากสอบไม่ผ่าน ระบบกำหนดระยะเวลาพักทบทวน 6 ชั่วโมงก่อนเปิดให้สอบใหม่', 'If below 85%, a mandatory 6-hour review cooldown applies before your next retake')}</li>
            </ul>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleStartExam}
              disabled={loading || cooldownActive}
            >
              {cooldownActive ? <Clock size={16} /> : examInfo.passed ? <RotateCcw size={16} /> : <ClipboardCheck size={16} />}
              <span>
                {loading
                  ? t('กำลังเตรียมชุดข้อสอบ...', 'Preparing randomized exam...')
                  : cooldownActive
                    ? t(`รอครบ 6 ชม. (${formatCountdown(cooldownLeft)})`, `Retake Locked (${formatCountdown(cooldownLeft)})`)
                    : examInfo.activeAttemptId
                      ? t('ทำข้อสอบที่ค้างไว้ต่อ', 'Resume In-Progress Exam')
                      : examInfo.passed
                        ? t('ทำแบบทดสอบอีกครั้ง (เพิ่มคะแนน)', 'Retake Exam to Improve Score')
                        : t('เริ่มทำแบบทดสอบ (20 ข้อ)', 'Start Final Exam (20 Questions)')}
              </span>
            </button>
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1.15rem', color: 'var(--teal-dark)', marginBottom: '0.75rem' }}>
              {t('ประวัติการสอบของคุณ', 'Your Attempt History')}
            </h2>
            {examInfo.attempts && examInfo.attempts.length > 0 ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>{t('วันที่สอบ', 'Date')}</th>
                      <th>{t('คะแนน', 'Score')}</th>
                      <th>{t('ผลลัพธ์', 'Status')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {examInfo.attempts.map((a) => (
                      <tr key={a.id}>
                        <td>{new Date(a.submittedAt).toLocaleString(lang === 'th' ? 'th-TH' : 'en-GB')}</td>
                        <td className="mono">
                          {a.scorePercent}% ({a.correctCount}/{a.totalQuestions})
                        </td>
                        <td>
                          {a.passed ? (
                            <span className="badge badge-success">{t('ผ่าน ≥ 85%', 'Passed ≥ 85%')}</span>
                          ) : (
                            <span className="badge badge-danger">{t('ไม่ผ่าน (พัก 6 ชม.)', 'Failed (6h Wait)')}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: 'var(--soft)', margin: 0 }}>
                {t('ยังไม่มีประวัติการส่งข้อสอบ กดปุ่ม "เริ่มทำแบบทดสอบ" เมื่อพร้อม', 'No submitted attempts yet. Click "Start Final Exam" when ready.')}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
