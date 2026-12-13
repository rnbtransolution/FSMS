import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Search, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useLang } from '../context/LangContext.jsx';

export default function VerifyPage({ initialCode = '' }) {
  const { lang, t } = useLang();
  const [certCode, setCertCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const runLookup = async (codeToLookup) => {
    const clean = String(codeToLookup || '').trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await apiFetch(`/api/certificates/verify/${encodeURIComponent(clean)}`);
      setResult(data);
    } catch (err) {
      setResult({
        valid: false,
        code: err.code || 'VERIFY_FAILED',
        message: err.message || 'Unable to reach verification server.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialCode) {
      setCertCode(initialCode);
      runLookup(initialCode);
    }
  }, [initialCode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runLookup(certCode);
  };

  return (
    <div style={{ maxWidth: 740, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <div className="kicker">R&amp;B TRANSOLUTION • PUBLIC CREDENTIAL REGISTRY</div>
          <h1>{t('ตรวจสอบความถูกต้องใบประกาศนียบัตร', 'Verify Certificate Authenticity')}</h1>
          <p>
            {t(
              'กรอกเลขที่ใบประกาศนียบัตร (เช่น RNB-FH-2026-XXXXXXXX) หรือสแกน QR Code บนใบประกาศฯ เพื่อตรวจสอบสถานะและลายเซ็นดิจิทัลโดยตรงจากฐานข้อมูล R&B Transolution',
              'Enter a certificate ID (e.g., RNB-FH-2026-XXXXXXXX) or scan the QR code printed on the certificate to verify its authenticity and HMAC seal.'
            )}
          </p>
        </div>
      </div>

      <section className="card card-accent" style={{ marginBottom: '1.25rem' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <label htmlFor="verify-code-input" className="sr-only">
            {t('เลขที่ใบประกาศนียบัตร', 'Certificate Number')}
          </label>
          <input
            id="verify-code-input"
            type="text"
            className="mono"
            style={{
              flex: 1,
              minWidth: 240,
              padding: '0.65rem 0.85rem',
              border: '1px solid var(--mist)',
              borderRadius: 'var(--radius-sm)',
              textTransform: 'uppercase',
            }}
            placeholder="RNB-FH-2026-XXXXXXXX"
            value={certCode}
            onChange={(e) => setCertCode(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-primary" disabled={loading}>
            <Search size={16} />
            <span>{loading ? t('กำลังตรวจสอบ...', 'Verifying...') : t('ตรวจสอบ', 'Verify')}</span>
          </button>
        </form>
      </section>

      {result && (
        <section className={`card ${result.valid ? 'card-accent' : 'card-terracotta'}`}>
          {result.valid && result.certificate ? (
            <>
              <div className="alert alert-success">
                <CheckCircle2 size={20} style={{ flexShrink: 0 }} />
                <div>
                  <strong>{t('ใบประกาศนียบัตรถูกต้องและมีผลบังคับใช้', 'Valid & Authentic Credential')}</strong>
                  <div style={{ fontSize: '0.84rem' }}>
                    {t('ลายเซ็นดิจิทัล HMAC-SHA256 ตรงกับทะเบียนกลางของ R&B Transolution', 'Cryptographic HMAC-SHA256 seal verified against R&B Transolution registry.')}
                  </div>
                </div>
              </div>

              <table className="bank-detail-table">
                <tbody>
                  <tr>
                    <th>{t('เลขที่ใบประกาศนียบัตร', 'Certificate ID')}</th>
                    <td className="mono">{result.certificate.certCode}</td>
                  </tr>
                  <tr>
                    <th>{t('ชื่อผู้ได้รับประกาศนียบัตร (ไทย)', 'Recipient (Thai)')}</th>
                    <td>{result.certificate.recipientNameTh}</td>
                  </tr>
                  <tr>
                    <th>{t('ชื่อผู้ได้รับประกาศนียบัตร (อังกฤษ)', 'Recipient (English)')}</th>
                    <td>{result.certificate.recipientNameEn}</td>
                  </tr>
                  <tr>
                    <th>{t('สถานประกอบการ', 'Organization')}</th>
                    <td>{result.certificate.organization || '-'}</td>
                  </tr>
                  <tr>
                    <th>{t('หลักสูตร', 'Program')}</th>
                    <td>
                      {lang === 'th'
                        ? result.certificate.courseTitleTh
                        : result.certificate.courseTitleEn}
                    </td>
                  </tr>
                  <tr>
                    <th>{t('ผลคะแนนสอบ', 'Assessment Score')}</th>
                    <td>
                      {result.certificate.scorePercent}% (Pass ≥ {result.certificate.passingThreshold}%)
                    </td>
                  </tr>
                  <tr>
                    <th>{t('วันที่ออกใบประกาศฯ', 'Issued Date')}</th>
                    <td>
                      {new Date(result.certificate.issuedAt).toLocaleDateString(
                        lang === 'th' ? 'th-TH' : 'en-GB',
                        { day: '2-digit', month: 'long', year: 'numeric' }
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </>
          ) : (
            <div className="alert alert-danger" style={{ marginBottom: 0 }}>
              <AlertTriangle size={20} style={{ flexShrink: 0 }} />
              <div>
                <strong>
                  {result.status === 'REVOKED'
                    ? t('ใบประกาศนียบัตรฉบับนี้ถูกเพิกถอนแล้ว', 'This Certificate Has Been Revoked')
                    : t('ไม่พบข้อมูลใบประกาศนียบัตร', 'Certificate Not Found or Invalid')}
                </strong>
                <div style={{ fontSize: '0.86rem' }}>{result.message}</div>
              </div>
            </div>
          )}
        </section>
      )}

      {!result && (
        <div className="alert alert-info">
          <ShieldCheck size={18} style={{ flexShrink: 0 }} />
          <span>
            {t(
              'หน้าตรวจสอบนี้เปิดเผยเฉพาะชื่อผู้ได้รับใบประกาศฯ หลักสูตร และสถานะความถูกต้อง โดยไม่เปิดเผยอีเมลหรือเบอร์โทรศัพท์ส่วนบุคคล',
              'This public registry displays only credential authenticity and recipient name—private contact details are never exposed.'
            )}
          </span>
        </div>
      )}
    </div>
  );
}
