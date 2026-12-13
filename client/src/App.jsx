import React, { useCallback, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { LangProvider, useLang } from './context/LangContext.jsx';
import { apiFetch } from './lib/api.js';
import Navbar from './components/Navbar.jsx';
import AuthPage from './pages/AuthPage.jsx';
import LearningPage from './pages/LearningPage.jsx';
import ExamPage from './pages/ExamPage.jsx';
import PaymentPage from './pages/PaymentPage.jsx';
import CertificatePage from './pages/CertificatePage.jsx';
import VerifyPage from './pages/VerifyPage.jsx';
import AdminPage from './pages/AdminPage.jsx';

function parseVerifyCodeFromUrl() {
  const match = window.location.pathname.match(/^\/verify\/([A-Za-z0-9-]+)$/);
  return match ? match[1].toUpperCase() : '';
}

function AppContent() {
  const { user, loading } = useAuth();
  const { t } = useLang();

  const initialVerifyCode = parseVerifyCodeFromUrl();
  const [activeView, setActiveView] = useState(
    window.location.pathname.startsWith('/verify') ? 'verify' : 'auth'
  );
  const [verifyCode, setVerifyCode] = useState(initialVerifyCode);
  const [overview, setOverview] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(false);

  const loadOverview = useCallback(async () => {
    if (!user || user.role === 'admin') return;
    setOverviewLoading(true);
    try {
      const data = await apiFetch('/api/course/overview');
      setOverview(data);
    } catch {
      // handled gracefully
    } finally {
      setOverviewLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (loading) return;
    if (window.location.pathname.startsWith('/verify')) {
      setActiveView('verify');
      return;
    }
    if (!user) {
      setOverview(null);
      setActiveView('auth');
      return;
    }
    if (user.role === 'admin') {
      setActiveView('admin');
      return;
    }
    setActiveView((prev) => (prev === 'auth' || prev === 'admin' ? 'learn' : prev));
    loadOverview();
  }, [user, loading, loadOverview]);

  const navigate = (nextView, optionalVerifyCode = '') => {
    setActiveView(nextView);
    if (nextView === 'verify') {
      setVerifyCode(optionalVerifyCode);
      const nextPath = optionalVerifyCode ? `/verify/${optionalVerifyCode}` : '/verify';
      window.history.pushState({}, '', nextPath);
    } else if (window.location.pathname.startsWith('/verify')) {
      window.history.pushState({}, '', '/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="app-shell">
        <main className="main-container">
          <div className="card" aria-busy="true">
            {t('กำลังเชื่อมต่อระบบ Food Handler Program...', 'Loading R&B Transolution Food Handler Platform...')}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Navbar activeView={activeView} onNavigate={navigate} />

      <main className="main-container">
        {activeView === 'verify' && <VerifyPage initialCode={verifyCode} />}

        {activeView !== 'verify' && !user && (
          <AuthPage
            onSuccess={(loggedInUser) => {
              if (loggedInUser.role === 'admin') {
                navigate('admin');
              } else {
                navigate('learn');
              }
            }}
            onOpenVerify={() => navigate('verify')}
          />
        )}

        {activeView === 'admin' && user?.role === 'admin' && <AdminPage />}

        {user && user.role !== 'admin' && activeView !== 'verify' && (
          <>
            {overviewLoading && !overview ? (
              <div className="card" aria-busy="true">
                {t('กำลังโหลดข้อมูลหลักสูตร...', 'Loading curriculum and progress...')}
              </div>
            ) : overview ? (
              <>
                {activeView === 'learn' && (
                  <LearningPage
                    overview={overview}
                    onRefreshOverview={loadOverview}
                    onGoToExam={() => navigate('exam')}
                  />
                )}
                {activeView === 'exam' && (
                  <ExamPage
                    overview={overview}
                    onRefreshOverview={loadOverview}
                    onGoToPayment={() => navigate('payment')}
                    onGoToCertificate={() => navigate('certificate')}
                    onGoToLearn={() => navigate('learn')}
                  />
                )}
                {activeView === 'payment' && (
                  <PaymentPage
                    onRefreshOverview={loadOverview}
                    onGoToCertificate={() => navigate('certificate')}
                  />
                )}
                {activeView === 'certificate' && (
                  <CertificatePage
                    overview={overview}
                    onGoToExam={() => navigate('exam')}
                    onGoToPayment={() => navigate('payment')}
                    onOpenVerify={(code) => navigate('verify', code)}
                  />
                )}
              </>
            ) : null}
          </>
        )}
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <div>
            <strong>R&amp;B Transolution</strong> • Food Handler Training &amp; Accreditation Platform
          </div>
          <div>
            LINE OA: <a href="https://lin.ee/482bqDUr" target="_blank" rel="noopener noreferrer">@rnbtransolution</a>
            {' · '}Tel: 089-104-1992{' · '}services@rnb-transolution.com
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <LangProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </LangProvider>
  );
}
