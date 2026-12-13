import React, { useState } from 'react';
import { Award, BookOpen, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';

export default function AuthPage({ onSuccess, onOpenVerify }) {
  const { login, register } = useAuth();
  const { t } = useLang();

  const [mode, setMode] = useState('login');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const [regForm, setRegForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    fullNameTh: '',
    fullNameEn: '',
    phone: '',
    organization: '',
    businessType: 'restaurant',
    pdpaConsent: false,
  });

  const passwordRules = [
    { ok: regForm.password.length >= 10, label: t('อย่างน้อย 10 ตัวอักษร', 'At least 10 characters') },
    { ok: /[A-Z]/.test(regForm.password), label: t('ตัวพิมพ์ใหญ่ (A-Z)', 'Uppercase (A-Z)') },
    { ok: /[a-z]/.test(regForm.password), label: t('ตัวพิมพ์เล็ก (a-z)', 'Lowercase (a-z)') },
    { ok: /[0-9]/.test(regForm.password), label: t('ตัวเลข (0-9)', 'Number (0-9)') },
    { ok: /[^A-Za-z0-9]/.test(regForm.password), label: t('อักขระพิเศษ (!@#$)', 'Symbol (!@#$)') },
  ];

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const user = await login(loginEmail, loginPassword);
      onSuccess(user);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setFieldErrors({});

    if (regForm.password !== regForm.confirmPassword) {
      setFieldErrors({ confirmPassword: [t('รหัสผ่านทั้งสองช่องไม่ตรงกัน', 'Passwords do not match')] });
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        email: regForm.email,
        password: regForm.password,
        fullNameTh: regForm.fullNameTh,
        fullNameEn: regForm.fullNameEn,
        phone: regForm.phone,
        organization: regForm.organization,
        businessType: regForm.businessType,
        pdpaConsent: regForm.pdpaConsent,
      });
      onSuccess(user);
    } catch (err) {
      setErrorMsg(err.message);
      if (err.details && typeof err.details === 'object') {
        setFieldErrors(err.details);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-split">
      <section className="auth-hero" aria-label={t('รายละเอียดหลักสูตร', 'Course Overview')}>
        <div className="kicker" style={{ color: '#E06B42' }}>
          R&amp;B TRANSOLUTION • ONLINE ACCREDITATION
        </div>
        <h1>
          {t(
            'Food Handler Program — หลักสูตรผู้สัมผัสอาหารออนไลน์',
            'Food Handler Program — Online Certification Platform'
          )}
        </h1>
        <p>
          {t(
            'หลักสูตรมาตรฐานสุขาภิบาลอาหาร 5 ชั่วโมงเต็ม (5 บทเรียน อินโฟกราฟิกและเสียงบรรยาย) สำหรับพนักงานครัว พนักงานเสิร์ฟ และผู้ประกอบการร้านอาหาร คาเฟ่ และโรงแรม สอบผ่านเกณฑ์ 85% (สอบใหม่ได้หลังพักทบทวน 6 ชม.) และรับใบประกาศนียบัตรพร้อม QR Code',
            '5-hour accredited food sanitation training with interactive infographics and audio briefings for kitchen, service, restaurant, cafe, and hotel teams. Pass the 85% assessment (6-hour cooldown on retakes), verify transfer via LINE OA, and download your QR-verified certificate.'
          )}
        </p>

        <ul className="auth-module-list">
          <li>
            <BookOpen size={18} color="#E06B42" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>{t('1. สุขอนามัยส่วนบุคคล', '1. Personal Hygiene')}</strong> —{' '}
              {t('ล้างมือ 7 ขั้นตอน การแต่งกาย และนโยบายคัดกรองสุขภาพ', '7-step handwashing, attire standards & illness exclusion')}
            </div>
          </li>
          <li>
            <ShieldCheck size={18} color="#E06B42" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>{t('2. การป้องกันการปนเปื้อน', '2. Cross-Contamination Prevention')}</strong> —{' '}
              {t('อันตราย 4 ประเภท ระบบเขียงแยกสี และสารก่อภูมิแพ้', '4 hazard types, color-coded boards & allergen control')}
            </div>
          </li>
          <li>
            <CheckCircle2 size={18} color="#E06B42" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>{t('3. การควบคุมอุณหภูมิและการเก็บรักษา', '3. Temperature Control & Storage')}</strong> —{' '}
              {t('Danger Zone 5–60°C, FIFO/FEFO และอุณหภูมิแกนกลาง ≥ 74°C', 'Danger Zone 5–60°C, FIFO/FEFO & core cooking ≥ 74°C')}
            </div>
          </li>
          <li>
            <Award size={18} color="#E06B42" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>{t('4. การทำความสะอาดและฆ่าเชื้อ', '4. Cleaning & Sanitizing')}</strong> —{' '}
              {t('ล้าง 3 อ่าง สารเคมีเกรดอาหาร ขยะ และระบบ IPM', '3-compartment sink, food-grade chemicals & IPM')}
            </div>
          </li>
        </ul>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '0.75rem',
            marginTop: '1.25rem',
            paddingTop: '1.15rem',
            borderTop: '1px solid rgba(166, 203, 210, 0.25)',
            fontSize: '0.84rem',
          }}
        >
          <div>
            <div style={{ color: '#A6CBD2', fontSize: '0.75rem' }}>{t('ระยะเวลาเรียน / ค่าอบรม', 'Duration / Fee')}</div>
            <strong style={{ fontSize: '1.05rem', color: '#FFFFFF' }}>{t('5 ชม. • 500 บาท', '5 Hrs • 500 THB')}</strong>
          </div>
          <div>
            <div style={{ color: '#A6CBD2', fontSize: '0.75rem' }}>{t('เกณฑ์ผ่าน / สอบใหม่', 'Pass / Retake')}</div>
            <strong style={{ fontSize: '1.05rem', color: '#FFFFFF' }}>{t('≥ 85% • พัก 6 ชม.', '≥ 85% • 6h Wait')}</strong>
          </div>
          <div>
            <div style={{ color: '#A6CBD2', fontSize: '0.75rem' }}>{t('ยืนยันสลิปทาง', 'Slip Verification')}</div>
            <strong style={{ fontSize: '1.05rem', color: '#FFFFFF' }}>LINE @rnbtransolution</strong>
          </div>
        </div>

        <div style={{ marginTop: '1.25rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onOpenVerify}
          >
            <ShieldCheck size={15} />
            <span>{t('ตรวจสอบความถูกต้องใบประกาศนียบัตร', 'Verify an Issued Certificate')}</span>
          </button>
        </div>
      </section>

      <section className="card">
        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setErrorMsg('');
              setFieldErrors({});
            }}
          >
            {t('เข้าสู่ระบบผู้เรียน', 'Sign In')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setErrorMsg('');
              setFieldErrors({});
            }}
          >
            {t('ลงทะเบียนเรียนใหม่', 'Create Account')}
          </button>
        </div>

        {errorMsg && (
          <div className="alert alert-danger" role="alert">
            <Lock size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>{errorMsg}</span>
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="form-grid" noValidate>
            <div className="field">
              <label htmlFor="login-email">{t('อีเมล', 'Email Address')}</label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="name@restaurant.com"
              />
            </div>

            <div className="field">
              <label htmlFor="login-password">{t('รหัสผ่าน', 'Password')}</label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Lock size={16} />
              <span>{submitting ? t('กำลังตรวจสอบสิทธิ์...', 'Signing in...') : t('เข้าสู่ระบบ', 'Sign In')}</span>
            </button>

            <p className="field-hint" style={{ margin: 0 }}>
              {t(
                'ระบบป้องกันการเข้าถึงด้วยเซสชันเข้ารหัสฝั่งเซิร์ฟเวอร์ (HttpOnly Cookie) และระบบล็อกอัตโนมัติหากกรอกรหัสผ่านผิดเกิน 5 ครั้ง',
                'Protected with server-side HttpOnly sessions, CSRF verification, and automatic lockout after 5 failed attempts.'
              )}
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="form-grid" noValidate>
            <div className="form-grid form-grid-2">
              <div className="field">
                <label htmlFor="reg-name-th">{t('ชื่อ-นามสกุล (ภาษาไทย บนใบประกาศฯ)', 'Full Name (Thai — for Certificate)')}</label>
                <input
                  id="reg-name-th"
                  type="text"
                  required
                  value={regForm.fullNameTh}
                  onChange={(e) => setRegForm({ ...regForm, fullNameTh: e.target.value })}
                  placeholder="นายสมชาย ใจดี"
                />
                {fieldErrors.fullNameTh && <span className="field-error">{fieldErrors.fullNameTh[0]}</span>}
              </div>

              <div className="field">
                <label htmlFor="reg-name-en">{t('ชื่อ-นามสกุล (ภาษาอังกฤษ)', 'Full Name (English — for Certificate)')}</label>
                <input
                  id="reg-name-en"
                  type="text"
                  required
                  value={regForm.fullNameEn}
                  onChange={(e) => setRegForm({ ...regForm, fullNameEn: e.target.value })}
                  placeholder="Somchai Jaidee"
                />
                {fieldErrors.fullNameEn && <span className="field-error">{fieldErrors.fullNameEn[0]}</span>}
              </div>
            </div>

            <div className="form-grid form-grid-2">
              <div className="field">
                <label htmlFor="reg-email">{t('อีเมลสำหรับเข้าสู่ระบบ', 'Email Address')}</label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={regForm.email}
                  onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                />
                {fieldErrors.email && <span className="field-error">{fieldErrors.email[0]}</span>}
              </div>

              <div className="field">
                <label htmlFor="reg-phone">{t('เบอร์โทรศัพท์', 'Phone Number')}</label>
                <input
                  id="reg-phone"
                  type="tel"
                  required
                  value={regForm.phone}
                  onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                  placeholder="08X-XXX-XXXX"
                />
                {fieldErrors.phone && <span className="field-error">{fieldErrors.phone[0]}</span>}
              </div>
            </div>

            <div className="form-grid form-grid-2">
              <div className="field">
                <label htmlFor="reg-org">{t('ชื่อร้านอาหาร / คาเฟ่ / โรงแรม', 'Restaurant / Cafe / Hotel Name')}</label>
                <input
                  id="reg-org"
                  type="text"
                  required
                  value={regForm.organization}
                  onChange={(e) => setRegForm({ ...regForm, organization: e.target.value })}
                />
                {fieldErrors.organization && <span className="field-error">{fieldErrors.organization[0]}</span>}
              </div>

              <div className="field">
                <label htmlFor="reg-type">{t('ประเภทธุรกิจ', 'Business Type')}</label>
                <select
                  id="reg-type"
                  value={regForm.businessType}
                  onChange={(e) => setRegForm({ ...regForm, businessType: e.target.value })}
                >
                  <option value="restaurant">{t('ร้านอาหาร (Restaurant)', 'Restaurant')}</option>
                  <option value="cafe">{t('คาเฟ่ / เบเกอรี่ (Cafe)', 'Cafe')}</option>
                  <option value="hotel">{t('โรงแรม / รีสอร์ต (Hotel)', 'Hotel / Resort')}</option>
                  <option value="catering">{t('จัดเลี้ยง / ครัวกลาง (Catering)', 'Catering / Central Kitchen')}</option>
                  <option value="bakery">{t('เบเกอรี่ (Bakery)', 'Bakery')}</option>
                  <option value="other">{t('อื่น ๆ (Other)', 'Other')}</option>
                </select>
              </div>
            </div>

            <div className="form-grid form-grid-2">
              <div className="field">
                <label htmlFor="reg-pass">{t('รหัสผ่าน (ความปลอดภัยสูง)', 'Strong Password')}</label>
                <input
                  id="reg-pass"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={regForm.password}
                  onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                />
                {fieldErrors.password && <span className="field-error">{fieldErrors.password[0]}</span>}
              </div>

              <div className="field">
                <label htmlFor="reg-pass-confirm">{t('ยืนยันรหัสผ่าน', 'Confirm Password')}</label>
                <input
                  id="reg-pass-confirm"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={regForm.confirmPassword}
                  onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                />
                {fieldErrors.confirmPassword && (
                  <span className="field-error">{fieldErrors.confirmPassword[0]}</span>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
              {passwordRules.map((r) => (
                <span key={r.label} className={`badge ${r.ok ? 'badge-success' : 'badge-teal'}`}>
                  {r.label}
                </span>
              ))}
            </div>

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={regForm.pdpaConsent}
                onChange={(e) => setRegForm({ ...regForm, pdpaConsent: e.target.checked })}
              />
              <span>
                {t(
                  'ข้าพเจ้ายินยอมให้ R&B Transolution จัดเก็บข้อมูลส่วนบุคคลเพื่อการเรียนการสอน การตรวจสอบการชำระเงิน และการออกใบประกาศนียบัตรตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA)',
                  'I consent to R&B Transolution processing my personal details for training delivery, payment verification, and digital certificate issuance in compliance with PDPA.'
                )}
              </span>
            </label>
            {fieldErrors.pdpaConsent && <span className="field-error">{fieldErrors.pdpaConsent[0]}</span>}

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <span>
                {submitting ? t('กำลังสร้างบัญชีผู้เรียน...', 'Creating account...') : t('ลงทะเบียนและเริ่มเรียน', 'Register & Start Learning')}
              </span>
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
