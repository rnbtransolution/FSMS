import React from 'react';
import {
  Award,
  BookOpen,
  ClipboardCheck,
  CreditCard,
  LogOut,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useLang } from '../context/LangContext.jsx';

export default function Navbar({ activeView, onNavigate }) {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLang();

  const handleLogout = async () => {
    await logout();
    onNavigate('auth');
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button
          type="button"
          className="brand-lockup"
          onClick={() => onNavigate(user ? (user.role === 'admin' ? 'admin' : 'learn') : 'auth')}
          aria-label="R&B Transolution Food Handler Program Home"
        >
          <img src="/brand/rb-crest-horizontal-white.svg" alt="R&B Transolution" />
          <span className="brand-divider" aria-hidden="true" />
          <span className="brand-program">
            {t('หลักสูตรผู้สัมผัสอาหาร', 'Food Handler Program')}
          </span>
        </button>

        <nav className="nav-links" aria-label={t('เมนูหลัก', 'Main Navigation')}>
          {user && user.role !== 'admin' && (
            <>
              <button
                type="button"
                className={`nav-btn ${activeView === 'learn' ? 'active' : ''}`}
                onClick={() => onNavigate('learn')}
              >
                <BookOpen size={15} />
                <span>{t('บทเรียน (4 บท)', 'Lessons (4)')}</span>
              </button>
              <button
                type="button"
                className={`nav-btn ${activeView === 'exam' ? 'active' : ''}`}
                onClick={() => onNavigate('exam')}
              >
                <ClipboardCheck size={15} />
                <span>{t('แบบทดสอบ (85%)', 'Assessment (85%)')}</span>
              </button>
              <button
                type="button"
                className={`nav-btn ${activeView === 'payment' ? 'active' : ''}`}
                onClick={() => onNavigate('payment')}
              >
                <CreditCard size={15} />
                <span>{t('ชำระเงิน & LINE OA', 'Payment & LINE OA')}</span>
              </button>
              <button
                type="button"
                className={`nav-btn ${activeView === 'certificate' ? 'active' : ''}`}
                onClick={() => onNavigate('certificate')}
              >
                <Award size={15} />
                <span>{t('ใบประกาศนียบัตร', 'Certificate')}</span>
              </button>
            </>
          )}

          {user && user.role === 'admin' && (
            <button
              type="button"
              className={`nav-btn ${activeView === 'admin' ? 'active' : ''}`}
              onClick={() => onNavigate('admin')}
            >
              <UserCheck size={15} />
              <span>{t('ศูนย์ตรวจสอบสลิป (Admin)', 'Admin Verification')}</span>
            </button>
          )}

          <button
            type="button"
            className={`nav-btn ${activeView === 'verify' ? 'active' : ''}`}
            onClick={() => onNavigate('verify')}
          >
            <ShieldCheck size={15} />
            <span>{t('ตรวจสอบใบประกาศฯ', 'Verify Cert')}</span>
          </button>
        </nav>

        <div className="topbar-actions">
          <div className="lang-toggle" role="group" aria-label="Language switch">
            <button
              type="button"
              className={lang === 'th' ? 'active' : ''}
              onClick={() => setLang('th')}
            >
              TH
            </button>
            <button
              type="button"
              className={lang === 'en' ? 'active' : ''}
              onClick={() => setLang('en')}
            >
              EN
            </button>
          </div>

          {user && (
            <button
              type="button"
              className="nav-btn"
              onClick={handleLogout}
              title={user.email}
            >
              <LogOut size={15} />
              <span>{t('ออกจากระบบ', 'Sign Out')}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
