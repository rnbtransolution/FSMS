import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  Lock,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useLang } from '../context/LangContext.jsx';
import ChapterVideo from '../components/ChapterVideo.jsx';
import ModuleInfographic from '../components/ModuleInfographic.jsx';

function formatClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds || 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function LearningPage({ overview, onRefreshOverview, onGoToExam }) {
  const { lang, t } = useLang();
  const modules = overview.modules || [];
  const progressObj = overview.progress || {};
  const moduleCount = progressObj.totalModules || modules.length;
  const totalHours = overview.course?.totalHours || moduleCount;
  const completedIds = progressObj.completedModuleIds || [];
  const requiredPerMod = progressObj.requiredSecondsPerModule || 3600;
  const requiredTotal = progressObj.requiredTotalStudySeconds || 14400;

  const [selectedModIdx, setSelectedModIdx] = useState(0);
  const [chapterIdx, setChapterIdx] = useState(0); // 0..3 = chapters, 4 = knowledge check
  const [selectedOption, setSelectedOption] = useState(null);
  const [checkFeedback, setCheckFeedback] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Local smooth tick synced cleanly with server heartbeats every 15s
  const [liveModSeconds, setLiveModSeconds] = useState({});
  const [viewedByMod, setViewedByMod] = useState({});
  const pendingSecRef = useRef(0);

  const currentModule = modules[selectedModIdx];
  const chapters = currentModule?.chapters || [];
  const isCheckStep = chapterIdx >= chapters.length;
  const activeChapter = !isCheckStep ? chapters[chapterIdx] : chapters[chapters.length - 1];

  // Hydrate initial server study times & viewed chapters
  useEffect(() => {
    const serverMods = progressObj.modules || {};
    const secMap = {};
    const viewMap = {};
    for (const [mId, info] of Object.entries(serverMods)) {
      secMap[mId] = info.timeSpentSeconds || 0;
      viewMap[mId] = info.chaptersViewed || [];
    }
    setLiveModSeconds((prev) => ({ ...secMap, ...prev }));
    setViewedByMod((prev) => {
      const merged = { ...prev };
      for (const [mId, arr] of Object.entries(viewMap)) {
        merged[mId] = Array.from(new Set([...(merged[mId] || []), ...arr]));
      }
      return merged;
    });
  }, [overview]);

  // Send immediate chapter-view heartbeat when opening a module/chapter
  useEffect(() => {
    if (!currentModule || !activeChapter) return;
    let cancelled = false;
    apiFetch(`/api/course/modules/${currentModule.id}/heartbeat`, {
      method: 'POST',
      body: { chapterId: activeChapter.id, activeSeconds: 0 },
    })
      .then((res) => {
        if (cancelled) return;
        setLiveModSeconds((prev) => ({ ...prev, [currentModule.id]: res.timeSpentSeconds }));
        setViewedByMod((prev) => ({ ...prev, [currentModule.id]: res.chaptersViewed }));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [currentModule?.id, activeChapter?.id]);

  // Active study timer: ticks 1s while tab is visible, persists heartbeat to server every 15s
  useEffect(() => {
    if (!currentModule || !activeChapter) return undefined;
    pendingSecRef.current = 0;

    const tickId = setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      pendingSecRef.current += 1;
      setLiveModSeconds((prev) => ({
        ...prev,
        [currentModule.id]: (prev[currentModule.id] || 0) + 1,
      }));
    }, 1000);

    const flushHeartbeat = async () => {
      if (pendingSecRef.current <= 0) return;
      const delta = Math.min(35, pendingSecRef.current);
      pendingSecRef.current = 0;
      try {
        const res = await apiFetch(`/api/course/modules/${currentModule.id}/heartbeat`, {
          method: 'POST',
          body: { chapterId: activeChapter.id, activeSeconds: delta },
        });
        setLiveModSeconds((prev) => ({ ...prev, [currentModule.id]: res.timeSpentSeconds }));
        setViewedByMod((prev) => ({ ...prev, [currentModule.id]: res.chaptersViewed }));
      } catch {
        // retry on next interval
      }
    };

    const syncId = setInterval(flushHeartbeat, 15000);
    return () => {
      clearInterval(tickId);
      clearInterval(syncId);
      flushHeartbeat();
    };
  }, [currentModule?.id, activeChapter?.id]);

  if (!currentModule) return null;

  const modSpent = liveModSeconds[currentModule.id] ?? progressObj.modules?.[currentModule.id]?.timeSpentSeconds ?? 0;
  const modViewed = viewedByMod[currentModule.id] ?? progressObj.modules?.[currentModule.id]?.chaptersViewed ?? [];
  const modTimeMet = modSpent >= requiredPerMod;
  const modChaptersMet = chapters.every((c) => modViewed.includes(c.id));
  const isCompleted = completedIds.includes(currentModule.id);
  const allCompleted = Boolean(progressObj.allModulesCompleted);

  const totalStudyLive = modules.reduce((sum, m) => {
    const s = liveModSeconds[m.id] ?? progressObj.modules?.[m.id]?.timeSpentSeconds ?? 0;
    return sum + Math.min(s, requiredPerMod);
  }, 0);
  const totalPct = Math.min(100, Math.round((totalStudyLive / Math.max(1, requiredTotal)) * 100));
  const modPct = Math.min(100, Math.round((modSpent / Math.max(1, requiredPerMod)) * 100));

  const handleSelectModule = (idx) => {
    setSelectedModIdx(idx);
    setChapterIdx(0);
    setSelectedOption(null);
    setCheckFeedback(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCheckSubmit = async (e) => {
    e.preventDefault();
    if (selectedOption === null) return;
    setSubmitting(true);
    setCheckFeedback(null);
    try {
      const res = await apiFetch(`/api/course/modules/${currentModule.id}/complete`, {
        method: 'POST',
        body: { selectedOptionIndex: selectedOption },
      });
      if (res.correct) {
        setCheckFeedback({
          type: 'success',
          message: t(
            'คำตอบถูกต้อง บันทึกการผ่านบทเรียนครบ 60 นาทีเรียบร้อยแล้ว',
            'Correct. This 60-minute module has been verified and completed.'
          ),
        });
        await onRefreshOverview();
      } else {
        setCheckFeedback({
          type: 'danger',
          message: lang === 'th' ? res.messageTh : res.messageEn,
        });
      }
    } catch (err) {
      setCheckFeedback({ type: 'danger', message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      {/* 5-Hour Accredited Study Studio Header */}
      <div className="studio-banner">
        <div>
          <div className="kicker" style={{ color: '#E06B42', marginBottom: 4 }}>
            {t(`หลักสูตรรับรอง ${totalHours} ชั่วโมง • อินโฟกราฟิกและสื่อมัลติมีเดีย`, `${totalHours}-HOUR ACCREDITED LEARNING STUDIO • INTERACTIVE VISUALS`)}
          </div>
          <h1>{lang === 'th' ? overview.course.titleTh : overview.course.titleEn}</h1>
          <p>{lang === 'th' ? overview.course.audienceTh : overview.course.audienceEn}</p>
        </div>

        <div className="studio-clock-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontSize: '0.76rem', color: '#A6CBD2', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Clock size={14} />
              {t(`เวลาเรียนสะสม (เกณฑ์ ${totalHours} ชั่วโมง)`, `Accredited Study Time (${totalHours}-Hr Goal)`)}
            </span>
            <span className="live-dot-pill">LIVE</span>
          </div>
          <div className="mono" style={{ fontSize: '1.35rem', fontWeight: 700, color: '#FFFFFF', margin: '4px 0 6px' }}>
            {formatClock(totalStudyLive)} <span style={{ fontSize: '0.85rem', color: '#A6CBD2' }}>/ {formatClock(requiredTotal)}</span>
          </div>
          <div className="progress-track" style={{ background: 'rgba(255,255,255,0.18)' }}>
            <div className="progress-fill" style={{ width: `${totalPct}%`, background: '#E06B42' }} />
          </div>
          <div style={{ fontSize: '0.75rem', color: '#A6CBD2', marginTop: 6 }}>
            {t(
              `ผ่านแล้ว ${completedIds.length}/${moduleCount} บทเรียน (${totalPct}%) • บันทึกเวลาจริงฝั่งเซิร์ฟเวอร์`,
              `${completedIds.length}/${moduleCount} modules completed (${totalPct}%) • Server-verified duration`
            )}
          </div>
        </div>
      </div>

      {allCompleted && (
        <div className="alert alert-success" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <CheckCircle2 size={18} />
            <span>
              {t(
                `คุณเรียนครบ ${totalHours} ชั่วโมงและผ่านคำถามทบทวนทั้ง ${moduleCount} บทเรียนแล้ว พร้อมเข้าทำแบบทดสอบหลังเรียน (เกณฑ์ผ่าน 85%)`,
                `You have completed all ${totalHours} hours across all ${moduleCount} modules. You are unlocked for the 85% final assessment.`
              )}
            </span>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={onGoToExam}>
            <ClipboardCheck size={15} />
            <span>{t('เข้าทำแบบทดสอบ', 'Go to Final Exam')}</span>
          </button>
        </div>
      )}

      <div className="course-layout">
        {/* Left Sidebar: modules with individual 60-min meters */}
        <aside className="card" style={{ padding: '1rem' }} aria-label={t(`สารบัญบทเรียน ${totalHours} ชั่วโมง`, `${totalHours}-Hour Module Navigation`)}>
          <h2 style={{ fontSize: '0.94rem', marginBottom: '0.75rem', color: 'var(--teal-dark)' }}>
            {t(`${moduleCount} บทเรียนหลัก (บทละ 60 นาที)`, `${moduleCount} Core Modules (60 Min Each)`)}
          </h2>

          <div className="module-nav-list">
            {modules.map((mod, idx) => {
              const done = completedIds.includes(mod.id);
              const spent = liveModSeconds[mod.id] ?? progressObj.modules?.[mod.id]?.timeSpentSeconds ?? 0;
              const pct = Math.min(100, Math.round((spent / Math.max(1, requiredPerMod)) * 100));
              return (
                <button
                  key={mod.id}
                  type="button"
                  className={`module-nav-item ${idx === selectedModIdx ? 'active' : ''}`}
                  onClick={() => handleSelectModule(idx)}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="mono" style={{ fontSize: '0.72rem', color: 'var(--terracotta)', fontWeight: 600 }}>
                      {mod.code} • {formatClock(spent)} / {formatClock(requiredPerMod)}
                    </div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--ink)', marginTop: 2 }}>
                      {lang === 'th' ? mod.titleTh : mod.titleEn}
                    </div>
                    <div className="progress-track" style={{ height: 5, marginTop: 6 }}>
                      <div className="progress-fill" style={{ width: `${pct}%`, background: done ? '#0D6E4E' : 'var(--teal)' }} />
                    </div>
                  </div>
                  {done ? (
                    <CheckCircle2 size={18} color="#0D6E4E" style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <Circle size={18} color="#A6CBD2" style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--line)' }}>
            <button
              type="button"
              className="btn btn-accent"
              style={{ width: '100%' }}
              disabled={!allCompleted}
              onClick={onGoToExam}
            >
              <ClipboardCheck size={16} />
              <span>
                {allCompleted
                  ? t('ทำแบบทดสอบหลังเรียน (85%)', 'Start Final Exam (85%)')
                  : t(`เรียนครบ ${totalHours} ชม. เพื่อปลดล็อกสอบ`, `Complete ${totalHours} Hrs to Unlock Exam`)}
              </span>
            </button>
          </div>
        </aside>

        {/* Main Multimedia Studio Canvas */}
        <article className="card card-accent" style={{ padding: '1.5rem' }}>
          {/* Module Title & Per-Module 60-Min Progress Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            <div>
              <span className="kicker" style={{ marginBottom: 4 }}>
                {currentModule.code} • 60 {t('นาที (4 บทย่อย)', 'MINUTES (4 VISUAL CHAPTERS)')}
              </span>
              <h2 style={{ fontSize: '1.45rem', color: 'var(--teal-dark)' }}>
                {lang === 'th' ? currentModule.titleTh : currentModule.titleEn}
              </h2>
            </div>

            <div className="mod-timer-pill">
              <Clock size={15} color={modTimeMet ? '#0D6E4E' : '#C85A32'} />
              <div>
                <div className="mono" style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--ink)' }}>
                  {formatClock(modSpent)} / {formatClock(requiredPerMod)} ({modPct}%)
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--soft)' }}>
                  {modTimeMet
                    ? t('ครบเกณฑ์เวลาเรียนบทนี้แล้ว', 'Module study duration met')
                    : t('ระบบบันทึกเวลาเรียนอัตโนมัติขณะเปิดเรียน', 'Active study time tracked server-side')}
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Chapter Stepper */}
          <div className="chapter-stepper" role="tablist" aria-label={t('บทย่อยในหมวดนี้', 'Module Chapters')}>
            {chapters.map((ch, idx) => {
              const viewed = modViewed.includes(ch.id);
              return (
                <button
                  key={ch.id}
                  type="button"
                  role="tab"
                  aria-selected={chapterIdx === idx}
                  className={`chapter-pill ${chapterIdx === idx ? 'active' : ''} ${viewed ? 'viewed' : ''}`}
                  onClick={() => setChapterIdx(idx)}
                >
                  <span className="mono">{idx + 1}</span>
                  <span>{t(`บทย่อย ${idx + 1}`, `Ch. ${idx + 1}`)}</span>
                  {viewed && <CheckCircle2 size={13} color="#0D6E4E" />}
                </button>
              );
            })}
            <button
              type="button"
              role="tab"
              aria-selected={isCheckStep}
              className={`chapter-pill check-pill ${isCheckStep ? 'active' : ''}`}
              onClick={() => setChapterIdx(chapters.length)}
            >
              {modTimeMet && modChaptersMet ? <ClipboardCheck size={14} /> : <Lock size={14} />}
              <span>{t('คำถามท้ายบท', 'Module Check')}</span>
            </button>
          </div>

          {/* CHAPTER VISUAL VIEW */}
          {!isCheckStep && activeChapter ? (
            <div className="chapter-stage">
              <div style={{ marginBottom: '0.9rem' }}>
                <span className="badge badge-teal" style={{ marginBottom: 6 }}>
                  {lang === 'th' ? activeChapter.badgeTh : activeChapter.badgeEn} • {activeChapter.durationMin} {t('นาที', 'min')}
                </span>
                <h3 style={{ fontSize: '1.22rem', color: 'var(--ink)', marginTop: 4 }}>
                  {lang === 'th' ? activeChapter.titleTh : activeChapter.titleEn}
                </h3>
              </div>

              {/* Chapter video (Thai), audio briefing otherwise */}
              <ChapterVideo
                chapterId={activeChapter.id}
                title={lang === 'th' ? activeChapter.titleTh : activeChapter.titleEn}
              />

              {/* Hero Custom Interactive Infographic */}
              <ModuleInfographic visualId={activeChapter.visualId} />

              {/* Concise Visual Key Takeaways */}
              <div className="takeaway-box">
                <div className="kicker" style={{ marginBottom: '0.55rem' }}>
                  {t('สรุปประเด็นสำคัญที่ต้องจำ', 'KEY VISUAL TAKEAWAYS')}
                </div>
                <div className="takeaway-grid">
                  {(lang === 'th' ? activeChapter.highlightsTh : activeChapter.highlightsEn).map((pt, i) => (
                    <div className="takeaway-card" key={i}>
                      <span className="mono takeaway-num">0{i + 1}</span>
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Side-by-Side DO / DON'T Standards */}
              <div className="dodont-grid">
                <div className="dodont-panel do">
                  <div className="dodont-head">
                    <CheckCircle2 size={16} />
                    <span>{t('สิ่งที่ต้องปฏิบัติ (DO)', 'STANDARD PRACTICE (DO)')}</span>
                  </div>
                  <ul>
                    {(lang === 'th' ? activeChapter.doTh : activeChapter.doEn).map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>

                <div className="dodont-panel dont">
                  <div className="dodont-head">
                    <XCircle size={16} />
                    <span>{t('ข้อห้ามเด็ดขาด (DON’T)', 'PROHIBITED (DON’T)')}</span>
                  </div>
                  <ul>
                    {(lang === 'th' ? activeChapter.dontTh : activeChapter.dontEn).map((d, i) => (
                      <li key={i}>{d}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Chapter Navigation Footer */}
              <div className="chapter-nav-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={chapterIdx === 0}
                  onClick={() => {
                    setChapterIdx((c) => Math.max(0, c - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <ArrowLeft size={15} />
                  <span>{t('บทย่อยก่อนหน้า', 'Previous Chapter')}</span>
                </button>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setChapterIdx((c) => c + 1);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <span>
                    {chapterIdx < chapters.length - 1
                      ? t('บทย่อยถัดไป', 'Next Visual Chapter')
                      : t('ไปที่คำถามทบทวนท้ายบท', 'Proceed to Module Check')}
                  </span>
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          ) : (
            /* KNOWLEDGE CHECK STEP */
            <section className="knowledge-box" style={{ marginTop: 0 }} aria-label={t('คำถามทบทวนท้ายบท', 'Module Knowledge Check')}>
              <div className="kicker">{t('คำถามทบทวนท้ายบท (ยืนยันการจบบทเรียน 60 นาที)', 'MODULE KNOWLEDGE CHECK')}</div>

              {(!modChaptersMet || !modTimeMet) && (
                <div className="alert alert-warn" role="status">
                  <Lock size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>{t('เงื่อนไขก่อนส่งคำถามท้ายบท:', 'Requirements before submitting:')}</strong>
                    <div style={{ fontSize: '0.86rem', marginTop: 3 }}>
                      {!modChaptersMet && (
                        <div>• {t('เปิดศึกษาครบทั้ง 4 บทย่อยในหมวดนี้', 'View all 4 visual chapters in this module')}</div>
                      )}
                      {!modTimeMet && (
                        <div>
                          • {t(
                            `เวลาเรียนสะสมครบ 60 นาที (เหลืออีก ${formatClock(requiredPerMod - modSpent)}) — สามารถย้อนดูอินโฟกราฟิกและฟังเสียงบรรยายได้ระหว่างรอเวลาครบ`,
                            `Reach 60 minutes accredited study time (${formatClock(requiredPerMod - modSpent)} remaining) — review infographics and audio guides while the clock counts.`
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <p style={{ fontWeight: 600, color: 'var(--ink)', margin: '0.5rem 0 0.75rem', fontSize: '1.02rem' }}>
                {lang === 'th'
                  ? currentModule.knowledgeCheck.questionTh
                  : currentModule.knowledgeCheck.questionEn}
              </p>

              {checkFeedback && (
                <div
                  className={`alert ${checkFeedback.type === 'success' ? 'alert-success' : 'alert-danger'}`}
                  role="status"
                >
                  {checkFeedback.type === 'success' ? <CheckCircle2 size={17} /> : <ShieldAlert size={17} />}
                  <span>{checkFeedback.message}</span>
                </div>
              )}

              <form onSubmit={handleCheckSubmit}>
                <div className="option-list" role="radiogroup">
                  {(lang === 'th'
                    ? currentModule.knowledgeCheck.optionsTh
                    : currentModule.knowledgeCheck.optionsEn
                  ).map((opt, oIdx) => (
                    <button
                      key={oIdx}
                      type="button"
                      role="radio"
                      aria-checked={selectedOption === oIdx}
                      className={`option-btn ${selectedOption === oIdx ? 'selected' : ''}`}
                      onClick={() => setSelectedOption(oIdx)}
                    >
                      <span className="option-letter">{String.fromCharCode(65 + oIdx)}</span>
                      <span>{opt}</span>
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={selectedOption === null || submitting || !modChaptersMet || !modTimeMet}
                  >
                    <CheckCircle2 size={16} />
                    <span>
                      {submitting
                        ? t('กำลังตรวจคำตอบ...', 'Verifying...')
                        : isCompleted
                          ? t('ตรวจคำตอบอีกครั้ง', 'Re-check Answer')
                          : t('ส่งคำตอบและยืนยันจบบทเรียน', 'Submit & Complete Module')}
                    </span>
                  </button>

                  {selectedModIdx < modules.length - 1 ? (
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handleSelectModule(selectedModIdx + 1)}
                    >
                      <span>{t('ไปบทเรียนถัดไป', 'Next Module')}</span>
                      <ArrowRight size={15} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-accent"
                      disabled={!allCompleted}
                      onClick={onGoToExam}
                    >
                      <span>{t('เข้าทำแบบทดสอบหลังเรียน', 'Proceed to Final Exam')}</span>
                      <ArrowRight size={15} />
                    </button>
                  )}
                </div>
              </form>
            </section>
          )}
        </article>
      </div>
    </div>
  );
}
