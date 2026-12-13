import React, { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Download,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { apiFetch, isGasMode } from '../lib/api.js';
import { openPrintableCertificate } from '../lib/certificatePrint.js';
import { useLang } from '../context/LangContext.jsx';

export default function CertificatePage({ overview, onGoToExam, onGoToPayment, onOpenVerify }) {
  const { t } = useLang();
  const [certData, setCertData] = useState(null);
  const [certLang, setCertLang] = useState('bilingual');
  const [downloading, setDownloading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const examPassed = Boolean(overview.exam?.passed);
  const paymentVerified = overview.payment?.status === 'VERIFIED';
  const unlocked = Boolean(overview.certificate?.canDownload);

  useEffect(() => {
    if (!unlocked) {
      setCertData(null);
      return;
    }
    apiFetch('/api/certificates/me')
      .then((res) => setCertData(res.certificate))
      .catch((err) => setErrorMsg(err.message));
  }, [unlocked]);

  const handleDownloadPdf = async () => {
    setErrorMsg('');
    setDownloading(true);
    try {
      if (isGasMode) {
        const payload = await apiFetch(
          `/api/certificates/download-payload?lang=${encodeURIComponent(certLang)}`
        );
        await openPrintableCertificate({
          ...payload,
          lang: certLang,
        });
        return;
      }

      const response = await fetch(`/api/certificates/download?lang=${encodeURIComponent(certLang)}`, {
        method: 'GET',
        credentials: 'include',
      });
      if (!response.ok) {
        const errJson = await response.json().catch(() => null);
        throw new Error(errJson?.error?.message || 'Certificate download blocked.');
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `RNB_Food_Handler_Certificate_${certData?.certCode || 'Official'}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="kicker">{t('การออกใบประกาศนียบัตรพร้อมรหัสตรวจสอบ QR', 'SERVER-VERIFIED DIGITAL CERTIFICATE')}</div>
          <h1>{t('ใบประกาศนียบัตรหลักสูตรผู้สัมผัสอาหาร', 'Food Handler Certificate')}</h1>
          <p>
            {t(
              'ใบประกาศนียบัตรสร้างและลงลายเซ็นดิจิทัล (HMAC-SHA256) บนเซิร์ฟเวอร์โดยตรง สามารถดาวน์โหลดได้เมื่อครบทั้ง 2 เงื่อนไขด้านล่างเท่านั้น',
              'Certificates are generated and cryptographically sealed (HMAC-SHA256) on the server only after both mandatory requirements are verified.'
            )}
          </p>
        </div>
      </div>

      {errorMsg && (
        <div className="alert alert-danger" role="alert">
          <Lock size={17} />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className={`gate-item ${examPassed ? 'passed' : ''}`}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: 4 }}>
              {examPassed ? <CheckCircle2 size={18} color="#0D6E4E" /> : <Lock size={18} color="#C85A32" />}
              <strong>{t('เงื่อนไขที่ 1: สอบผ่านเกณฑ์ขั้นต่ำ 85%', 'Requirement 1: Pass Assessment (≥ 85%)')}</strong>
            </div>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text)' }}>
              {examPassed
                ? t(
                    `ผ่านเกณฑ์แล้ว — คะแนนสูงสุดของคุณคือ ${overview.exam.bestScorePercent}%`,
                    `Met — your highest verified score is ${overview.exam.bestScorePercent}%.`
                  )
                : t(
                    `ยังไม่ผ่านเกณฑ์ 85% (คะแนนสูงสุดปัจจุบัน: ${overview.exam?.bestScorePercent || 0}%)`,
                    `Not yet met (current best score: ${overview.exam?.bestScorePercent || 0}%).`
                  )}
            </p>
          </div>
          {!examPassed && (
            <button type="button" className="btn btn-primary btn-sm" onClick={onGoToExam}>
              <ClipboardCheck size={14} />
              <span>{t('ไปทำแบบทดสอบ', 'Take Exam')}</span>
            </button>
          )}
        </div>

        <div className={`gate-item ${paymentVerified ? 'passed' : ''}`}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: 4 }}>
              {paymentVerified ? <CheckCircle2 size={18} color="#0D6E4E" /> : <Lock size={18} color="#C85A32" />}
              <strong>{t('เงื่อนไขที่ 2: ยืนยันการโอนเงินผ่าน LINE OA', 'Requirement 2: Verified Bank Transfer via LINE OA')}</strong>
            </div>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text)' }}>
              {paymentVerified
                ? t('ผ่านการตรวจสอบสลิปโอนเงินโดยทีมงาน R&B Transolution แล้ว', 'Bank transfer slip verified by R&B Transolution.')
                : t(
                    `สถานะปัจจุบัน: ${overview.payment?.status || 'UNPAID'} — กรุณาโอนเงินและส่งสลิปทาง LINE OA @rnbtransolution`,
                    `Current status: ${overview.payment?.status || 'UNPAID'} — transfer 500 THB and send slip to LINE OA @rnbtransolution.`
                  )}
            </p>
          </div>
          {!paymentVerified && (
            <button type="button" className="btn btn-accent btn-sm" onClick={onGoToPayment}>
              <CreditCard size={14} />
              <span>{t('ชำระเงิน & ส่งสลิป', 'Pay & Send Slip')}</span>
            </button>
          )}
        </div>
      </div>

      {unlocked && certData ? (
        <section className="card card-accent">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <div className="kicker">{t('ปลดล็อกใบประกาศนียบัตรเรียบร้อยแล้ว', 'CERTIFICATE UNLOCKED & ISSUED')}</div>
              <h2 style={{ fontSize: '1.35rem', color: 'var(--teal-dark)' }}>
                {certData.recipientNameTh} / {certData.recipientNameEn}
              </h2>
              <p style={{ color: 'var(--soft)', margin: '0.25rem 0 0' }}>{certData.organization}</p>
            </div>
            <span className="badge badge-success">
              <Award size={14} />
              {t('สถานะ: ใช้งานได้ (ACTIVE)', 'Status: ACTIVE')}
            </span>
          </div>

          <div className="metric-strip">
            <div className="metric-tile">
              <strong className="mono" style={{ fontSize: '1rem' }}>{certData.certCode}</strong>
              <span>{t('เลขที่ใบประกาศนียบัตร', 'Certificate Number')}</span>
            </div>
            <div className="metric-tile">
              <strong>{certData.scorePercent}%</strong>
              <span>{t('คะแนนสอบประเมินผล (เกณฑ์ ≥ 85%)', 'Verified Score (≥ 85% Pass)')}</span>
            </div>
            <div className="metric-tile">
              <strong className="mono" style={{ fontSize: '0.95rem' }}>{certData.sealPreview}</strong>
              <span>{t('รหัสลายเซ็นดิจิทัล (HMAC Seal)', 'Cryptographic HMAC Seal')}</span>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '1rem',
              paddingTop: '1rem',
              borderTop: '1px solid var(--line)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
              <label htmlFor="cert-lang-select" style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                {t('รูปแบบภาษาบนไฟล์ PDF:', 'PDF Language Layout:')}
              </label>
              <select
                id="cert-lang-select"
                value={certLang}
                onChange={(e) => setCertLang(e.target.value)}
                style={{
                  padding: '0.45rem 0.7rem',
                  border: '1px solid var(--mist)',
                  borderRadius: 'var(--radius-sm)',
                }}
              >
                <option value="bilingual">{t('สองภาษา (ไทย + อังกฤษ — แนะนำ)', 'Bilingual (Thai + English — Recommended)')}</option>
                <option value="th">{t('ภาษาไทย', 'Thai Primary')}</option>
                <option value="en">{t('ภาษาอังกฤษ (English)', 'English Only')}</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onOpenVerify(certData.certCode)}
              >
                <ShieldCheck size={16} />
                <span>{t('เปิดหน้าตรวจสอบสาธารณะ', 'Open Public Verification')}</span>
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleDownloadPdf}
                disabled={downloading}
              >
                <Download size={16} />
                <span>
                  {downloading
                    ? t('กำลังสร้างไฟล์ PDF ความละเอียดสูง...', 'Generating Official PDF...')
                    : t('ดาวน์โหลดใบประกาศนียบัตร (PDF A4)', 'Download Official Certificate (PDF A4)')}
                </span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
          <Lock size={34} color="#C85A32" style={{ marginBottom: '0.75rem' }} />
          <h2 style={{ fontSize: '1.2rem', color: 'var(--teal-dark)', marginBottom: '0.4rem' }}>
            {t('ใบประกาศนียบัตรยังคงถูกล็อกไว้เพื่อความปลอดภัย', 'Certificate Download Locked')}
          </h2>
          <p style={{ color: 'var(--soft)', maxWidth: '58ch', margin: '0 auto 1.25rem' }}>
            {t(
              'ระบบจะสร้างและปลดล็อกไฟล์ PDF ใบประกาศนียบัตรแบบ A4 แนวนอนพร้อม QR Code ตรวจสอบความถูกต้องทันทีที่คุณสอบผ่าน ≥ 85% และชำระเงินยืนยันสลิปทาง LINE OA ครบทั้งสองขั้นตอน',
              'Your official A4 Landscape PDF certificate with QR verification will unlock automatically once you pass the 85% assessment and complete bank transfer slip verification via LINE OA.'
            )}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {!examPassed && (
              <button type="button" className="btn btn-primary" onClick={onGoToExam}>
                {t('เข้าทำแบบทดสอบ (85%)', 'Take Assessment (85%)')}
              </button>
            )}
            {!paymentVerified && (
              <button type="button" className="btn btn-accent" onClick={onGoToPayment}>
                {t('ชำระเงินและส่งสลิป LINE OA', 'Bank Transfer & LINE OA')}
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
