import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Pencil,
  RefreshCw,
  ScanLine,
  Search,
  ShieldAlert,
  Users,
  XCircle,
} from 'lucide-react';
import { apiFetch, isGasMode } from '../lib/api.js';
import { useLang } from '../context/LangContext.jsx';

export default function AdminPage() {
  const { lang, t } = useLang();
  const [tab, setTab] = useState('payments');
  const [metrics, setMetrics] = useState(null);
  const [payments, setPayments] = useState([]);
  const [learners, setLearners] = useState([]);
  const [certs, setCerts] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [learnerSearch, setLearnerSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');
  const [actionNotice, setActionNotice] = useState('');
  const [slipModal, setSlipModal] = useState(null);
  const [slipLoading, setSlipLoading] = useState(false);
  const [rescanBusy, setRescanBusy] = useState(false);
  const [rescanNote, setRescanNote] = useState('');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setActionError('');
    try {
      const qs = new URLSearchParams();
      if (statusFilter) qs.set('status', statusFilter);
      if (search.trim()) qs.set('search', search.trim());

      const uqs = new URLSearchParams();
      if (learnerSearch.trim()) uqs.set('search', learnerSearch.trim());

      const [ov, payRes, userRes, certRes, logRes] = await Promise.all([
        apiFetch('/api/admin/overview'),
        apiFetch(`/api/admin/payments?${qs.toString()}`),
        apiFetch(`/api/admin/users?${uqs.toString()}`),
        apiFetch('/api/admin/certificates'),
        apiFetch('/api/admin/audit-logs?limit=40'),
      ]);
      setMetrics(ov.metrics);
      setPayments(payRes.data || []);
      setLearners(userRes.data || []);
      setCerts(certRes.data || []);
      setAuditLogs(logRes.data || []);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, search, learnerSearch]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleApprove = async (payment) => {
    setActionError('');
    try {
      await apiFetch(`/api/admin/payments/${payment.id}/verify`, {
        method: 'POST',
        headers: {
          'Idempotency-Key': `verify:v1:${payment.id}:${payment.submittedAt || 'manual'}`,
        },
        body: {
          transferAmount: payment.transferAmount || payment.amountThb,
        },
      });
      await loadAll();
    } catch (err) {
      setActionError(err.message);
    }
  };

  const handleRejectSubmit = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setActionError('');
    try {
      await apiFetch(`/api/admin/payments/${rejectTarget.id}/reject`, {
        method: 'POST',
        body: { reason: rejectReason },
      });
      setRejectTarget(null);
      setRejectReason('');
      await loadAll();
    } catch (err) {
      setActionError(err.message);
    }
  };

  const handleOpenSlipModal = async (payment) => {
    setRescanNote('');
    if (!isGasMode) {
      setSlipModal({
        paymentId: payment.id,
        paymentRef: payment.paymentRef,
        src: payment.slipUrl,
        ocr: payment.ocr || null,
      });
      return;
    }
    setSlipModal({
      paymentId: payment.id,
      paymentRef: payment.paymentRef,
      src: null,
      ocr: payment.ocr || null,
    });
    setSlipLoading(true);
    try {
      const res = await apiFetch(`/api/payments/${payment.id}/slip`);
      setSlipModal({
        paymentId: payment.id,
        paymentRef: payment.paymentRef,
        src: res.dataUri,
        ocr: payment.ocr || null,
      });
    } catch (err) {
      setSlipModal(null);
      setActionError(err.message);
    } finally {
      setSlipLoading(false);
    }
  };

  const handleRescanSlip = async () => {
    if (!slipModal?.paymentId) return;
    setRescanBusy(true);
    setRescanNote('');
    try {
      const res = await apiFetch(`/api/admin/payments/${slipModal.paymentId}/rescan-slip`, {
        method: 'POST',
      });
      if (res.configured === false) {
        setRescanNote(
          t(
            'ยังไม่ได้ตั้งค่า GEMINI_API_KEY บนเซิร์ฟเวอร์',
            'GEMINI_API_KEY is not configured on the server yet.'
          )
        );
        return;
      }
      if (res.ocr) {
        setSlipModal((prev) => (prev ? { ...prev, ocr: res.ocr } : prev));
        await loadAll();
      }
    } catch (err) {
      setRescanNote(err.message);
    } finally {
      setRescanBusy(false);
    }
  };

  const handleRevokeCert = async (certCode) => {
    const reason = window.prompt(t('ระบุเหตุผลในการเพิกถอนใบประกาศนียบัตร:', 'Enter certificate revocation reason:'));
    if (!reason || reason.trim().length < 4) return;
    setActionError('');
    try {
      await apiFetch(`/api/admin/certificates/${certCode}/revoke`, {
        method: 'POST',
        body: { reason: reason.trim() },
      });
      await loadAll();
    } catch (err) {
      setActionError(err.message);
    }
  };

  const openEditLearner = (learnerRecord) => {
    setEditError('');
    setActionNotice('');
    setEditTarget(learnerRecord);
    setEditForm({
      fullNameTh: learnerRecord.fullNameTh || '',
      fullNameEn: learnerRecord.fullNameEn || '',
      email: learnerRecord.email || '',
      phone: learnerRecord.phone || '',
      organization: learnerRecord.organization || '',
      businessType: learnerRecord.businessType || 'restaurant',
      unlockAccount: false,
      newPassword: '',
    });
  };

  const openEditFromPayment = (paymentRow) => {
    const matched = learners.find((u) => u.id === paymentRow.userId);
    if (matched) {
      openEditLearner(matched);
      return;
    }
    openEditLearner({
      id: paymentRow.userId,
      fullNameTh: paymentRow.learner.fullNameTh,
      fullNameEn: paymentRow.learner.fullNameEn,
      email: paymentRow.learner.email,
      phone: paymentRow.learner.phone || '',
      organization: paymentRow.learner.organization || '',
      businessType: 'restaurant',
      certCode: paymentRow.learner.certCode || null,
      certStatus: paymentRow.learner.certCode ? 'ACTIVE' : null,
      isLocked: false,
      failedLoginAttempts: 0,
    });
  };

  const handleEditLearnerSubmit = async (e) => {
    e.preventDefault();
    if (!editTarget || !editForm) return;
    setEditError('');
    setEditSaving(true);
    try {
      const payload = {
        fullNameTh: editForm.fullNameTh.trim(),
        fullNameEn: editForm.fullNameEn.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone.trim(),
        organization: editForm.organization.trim(),
        businessType: editForm.businessType,
        unlockAccount: Boolean(editForm.unlockAccount),
      };
      if (editForm.newPassword.trim()) {
        payload.newPassword = editForm.newPassword.trim();
      }

      const res = await apiFetch(`/api/admin/users/${editTarget.id}`, {
        method: 'PATCH',
        body: payload,
      });

      setEditTarget(null);
      setEditForm(null);
      setActionNotice(
        res.certificateResigned
          ? t(
              `บันทึกข้อมูลผู้เรียน "${res.user.fullNameTh}" และอัปเดตลายเซ็นดิจิทัลบนใบประกาศฯ เรียบร้อยแล้ว`,
              `Updated "${res.user.fullNameEn}" and automatically re-signed their active certificate.`
            )
          : t(
              `บันทึกข้อมูลผู้เรียน "${res.user.fullNameTh}" เรียบร้อยแล้ว`,
              `Learner profile for "${res.user.fullNameEn}" updated successfully.`
            )
      );
      await loadAll();
    } catch (err) {
      setEditError(err.message);
    } finally {
      setEditSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="kicker">R&amp;B TRANSOLUTION • ADMIN VERIFICATION CONSOLE</div>
          <h1>{t('ศูนย์ตรวจสอบการชำระเงินและใบประกาศนียบัตร', 'Payment & Certificate Operations Console')}</h1>
          <p>
            {t(
              'ตรวจสอบสลิปโอนเงินจาก LINE OA อนุมัติปลดล็อกใบประกาศนียบัตร และติดตามบันทึกความปลอดภัยของระบบ',
              'Review bank transfer slips received via LINE OA, approve certificate unlocks, and inspect security audit events.'
            )}
          </p>
        </div>

        <button type="button" className="btn btn-secondary" onClick={loadAll} disabled={loading}>
          <RefreshCw size={15} />
          <span>{t('รีเฟรชข้อมูล', 'Refresh')}</span>
        </button>
      </div>

      {actionError && (
        <div className="alert alert-danger" role="alert">
          <AlertTriangle size={17} />
          <span>{actionError}</span>
        </div>
      )}
      {actionNotice && (
        <div className="alert alert-success" role="status">
          <CheckCircle2 size={17} />
          <span>{actionNotice}</span>
        </div>
      )}

      {metrics && (
        <div className="grid-4" style={{ marginBottom: '1.25rem' }}>
          <div className="kpi-card">
            <strong>{metrics.totalLearners}</strong>
            <span>{t('ผู้ลงทะเบียนทั้งหมด', 'Registered Learners')}</span>
          </div>
          <div className="kpi-card">
            <strong>{metrics.passedLearners}</strong>
            <span>{t('สอบผ่านเกณฑ์ ≥ 85%', 'Passed Exam (≥ 85%)')}</span>
          </div>
          <div className="kpi-card" style={{ borderTopColor: 'var(--terracotta)' }}>
            <strong style={{ color: 'var(--terracotta)' }}>{metrics.pendingPayments}</strong>
            <span>{t('สลิปรอตรวจสอบ', 'Pending Slip Reviews')}</span>
          </div>
          <div className="kpi-card">
            <strong>{metrics.activeCertificates}</strong>
            <span>{t('ใบประกาศฯ ที่ออกแล้ว', 'Issued Certificates')}</span>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`btn btn-sm ${tab === 'payments' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('payments')}
        >
          {t('คิวตรวจสลิปโอนเงิน', 'Payment Verification Queue')}
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tab === 'learners' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('learners')}
        >
          <Users size={14} />
          <span>{t('ผู้เรียนทั้งหมด', 'Learners')}</span>
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tab === 'certs' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('certs')}
        >
          {t('ทะเบียนใบประกาศฯ', 'Issued Certificates')}
        </button>
        <button
          type="button"
          className={`btn btn-sm ${tab === 'audit' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setTab('audit')}
        >
          {t('บันทึกความปลอดภัย (Audit Log)', 'Security Audit Logs')}
        </button>
      </div>

      {tab === 'payments' && (
        <section className="card">
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
              <Search size={15} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--soft)' }} />
              <input
                type="search"
                aria-label={t('ค้นหาผู้เรียนหรือรหัสอ้างอิง', 'Search learner or reference')}
                placeholder={t('ค้นหาด้วยรหัส FH-... ชื่อ หรืออีเมล', 'Search by FH-... ref, name, or email')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.55rem 0.75rem 0.55rem 2rem',
                  border: '1px solid var(--mist)',
                  borderRadius: 'var(--radius-sm)',
                }}
              />
            </div>

            <select
              aria-label={t('กรองตามสถานะ', 'Filter by status')}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{
                padding: '0.55rem 0.75rem',
                border: '1px solid var(--mist)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <option value="">{t('ทุกสถานะ', 'All Statuses')}</option>
              <option value="PENDING_VERIFICATION">{t('รอตรวจสอบสลิป', 'Pending Verification')}</option>
              <option value="UNPAID">{t('ยังไม่ชำระ', 'Unpaid')}</option>
              <option value="VERIFIED">{t('ยืนยันแล้ว', 'Verified')}</option>
              <option value="REJECTED">{t('ปฏิเสธ', 'Rejected')}</option>
            </select>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('รหัสอ้างอิง', 'Reference')}</th>
                  <th>{t('ผู้เรียน / ร้าน', 'Learner / Workplace')}</th>
                  <th>{t('คะแนนสอบ', 'Exam')}</th>
                  <th>{t('ข้อมูลโอนเงิน', 'Transfer Details')}</th>
                  <th>{t('สถานะ', 'Status')}</th>
                  <th>{t('การดำเนินการ', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: 'center', color: 'var(--soft)', padding: '2rem' }}>
                      {t('ไม่พบรายการที่ตรงกับเงื่อนไข', 'No matching payment records found.')}
                    </td>
                  </tr>
                ) : (
                  payments.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div className="mono" style={{ fontWeight: 600 }}>{p.paymentRef}</div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--soft)' }}>{p.amountThb} THB</div>
                      </td>
                      <td>
                        <strong>{p.learner.fullNameTh}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--soft)' }}>
                          {p.learner.fullNameEn} • {p.learner.organization}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--soft)' }}>{p.learner.email}</div>
                      </td>
                      <td>
                        {p.learner.examPassed ? (
                          <span className="badge badge-success">{p.learner.bestScore}% Pass</span>
                        ) : (
                          <span className="badge badge-teal">
                            {p.learner.bestScore !== null ? `${p.learner.bestScore}%` : t('ยังไม่สอบ', 'No attempt')}
                          </span>
                        )}
                      </td>
                      <td>
                        <div style={{ fontSize: '0.82rem' }}>
                          {p.bankName || '-'} {p.transferAmount ? `(${p.transferAmount} THB)` : ''}
                        </div>
                        <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--soft)' }}>
                          {p.bankTransRef || t('ยังไม่ระบุเลขธุรกรรม', 'No trans ref')}
                        </div>
                        {p.ocr && (
                          <div style={{ marginTop: 4, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                            <span className={`badge ${p.ocr.promptPayMatched ? 'badge-success' : 'badge-danger'}`}>
                              {p.ocr.promptPayMatched
                                ? `PromptPay ${p.ocr.expectedPromptPayDisplay || '061-410-7730'} Matched`
                                : t('ปลายทางไม่ตรง PromptPay', 'PromptPay Mismatch')}
                            </span>
                            {!p.ocr.amountMatched && (
                              <span className="badge badge-warn">
                                {t('ยอดไม่ตรง', 'Amount Mismatch')}
                              </span>
                            )}
                          </div>
                        )}
                        {p.lineDisplayName && (
                          <div style={{ fontSize: '0.75rem', color: 'var(--teal)' }}>
                            LINE: {p.lineDisplayName}
                          </div>
                        )}
                      </td>
                      <td>
                        {p.status === 'VERIFIED' && <span className="badge badge-success">VERIFIED</span>}
                        {p.status === 'PENDING_VERIFICATION' && <span className="badge badge-warn">PENDING</span>}
                        {p.status === 'UNPAID' && <span className="badge badge-teal">UNPAID</span>}
                        {p.status === 'REJECTED' && <span className="badge badge-danger">REJECTED</span>}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          {p.hasSlipImage && (
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleOpenSlipModal(p)}
                            >
                              <Eye size={14} />
                              <span>{t('ดูสลิป', 'Slip')}</span>
                            </button>
                          )}
                          {p.status !== 'VERIFIED' && (
                            <>
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => handleApprove(p)}
                              >
                                <CheckCircle2 size={14} />
                                <span>{t('อนุมัติ', 'Verify')}</span>
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => {
                                  setRejectTarget(p);
                                  setRejectReason('');
                                }}
                              >
                                <XCircle size={14} />
                                <span>{t('ปฏิเสธ', 'Reject')}</span>
                              </button>
                            </>
                          )}
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => openEditFromPayment(p)}
                          >
                            <Pencil size={13} />
                            <span>{t('แก้ไข', 'Edit')}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'learners' && (
        <section className="card">
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
              <Search size={15} style={{ position: 'absolute', left: 10, top: 12, color: 'var(--soft)' }} />
              <input
                type="search"
                aria-label={t('ค้นหาผู้เรียน', 'Search learners')}
                placeholder={t('ค้นหาด้วยชื่อไทย ชื่ออังกฤษ อีเมล เบอร์โทร ร้าน หรือรหัส FH-...', 'Search by name, email, phone, workplace, or FH- ref')}
                value={learnerSearch}
                onChange={(e) => setLearnerSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.55rem 0.75rem 0.55rem 2rem',
                  border: '1px solid var(--mist)',
                  borderRadius: 'var(--radius-sm)',
                }}
              />
            </div>
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('ผู้เรียน / อีเมล', 'Learner / Email')}</th>
                  <th>{t('ร้าน / เบอร์โทร', 'Workplace / Phone')}</th>
                  <th>{t('ความคืบหน้า & สอบ', 'Progress & Exam')}</th>
                  <th>{t('การชำระเงิน & ใบประกาศฯ', 'Payment & Cert')}</th>
                  <th>{t('จัดการ', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {learners.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', color: 'var(--soft)', padding: '2rem' }}>
                      {t('ไม่พบข้อมูลผู้เรียน', 'No matching learners found.')}
                    </td>
                  </tr>
                ) : (
                  learners.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <strong>{u.fullNameTh}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--soft)' }}>{u.fullNameEn}</div>
                        <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--soft)' }}>{u.email}</div>
                        {u.isLocked && (
                          <span className="badge badge-danger" style={{ marginTop: 4 }}>
                            {t('บัญชีถูกล็อกชั่วคราว', 'LOCKED')}
                          </span>
                        )}
                      </td>
                      <td>
                        <div>{u.organization}</div>
                        <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--soft)' }}>{u.phone || '-'}</div>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.82rem' }}>
                          {u.completedModules}/{u.totalModules} {t('บท', 'Modules')}
                        </div>
                        {u.examPassed ? (
                          <span className="badge badge-success">{u.bestScore}% Pass</span>
                        ) : (
                          <span className="badge badge-teal">
                            {u.bestScore !== null ? `${u.bestScore}%` : t('ยังไม่สอบ', 'No attempt')}
                          </span>
                        )}
                      </td>
                      <td>
                        <div className="mono" style={{ fontSize: '0.76rem' }}>{u.paymentRef || '-'}</div>
                        <span
                          className={`badge ${
                            u.paymentStatus === 'VERIFIED'
                              ? 'badge-success'
                              : u.paymentStatus === 'PENDING_VERIFICATION'
                                ? 'badge-warn'
                                : u.paymentStatus === 'REJECTED'
                                  ? 'badge-danger'
                                  : 'badge-teal'
                          }`}
                        >
                          {u.paymentStatus}
                        </span>
                        {u.certCode && (
                          <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--teal)', marginTop: 4 }}>
                            {u.certCode}
                          </div>
                        )}
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEditLearner(u)}
                        >
                          <Pencil size={14} />
                          <span>{t('แก้ไขข้อมูล', 'Edit Info')}</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'certs' && (
        <section className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('เลขที่ใบประกาศฯ', 'Cert ID')}</th>
                  <th>{t('ผู้ได้รับ', 'Recipient')}</th>
                  <th>{t('คะแนน', 'Score')}</th>
                  <th>{t('วันที่ออก', 'Issued')}</th>
                  <th>{t('สถานะ', 'Status')}</th>
                  <th>{t('จัดการ', 'Action')}</th>
                </tr>
              </thead>
              <tbody>
                {certs.map((c) => (
                  <tr key={c.cert_code}>
                    <td className="mono">{c.cert_code}</td>
                    <td>
                      <strong>{c.recipient_name_th}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--soft)' }}>
                        {c.recipient_name_en} ({c.email})
                      </div>
                    </td>
                    <td className="mono">{c.score_percent}%</td>
                    <td>{new Date(c.issued_at).toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB')}</td>
                    <td>
                      <span className={`badge ${c.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                        {c.status}
                      </span>
                    </td>
                    <td>
                      {c.status === 'ACTIVE' && (
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleRevokeCert(c.cert_code)}
                        >
                          <ShieldAlert size={14} />
                          <span>{t('เพิกถอน', 'Revoke')}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'audit' && (
        <section className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t('เวลา', 'Timestamp')}</th>
                  <th>{t('เหตุการณ์', 'Event')}</th>
                  <th>IP</th>
                  <th>{t('รายละเอียด', 'Metadata')}</th>
                </tr>
              </thead>
              <tbody>
                {auditLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="mono" style={{ fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="mono" style={{ fontWeight: 600 }}>{log.event_type}</td>
                    <td className="mono" style={{ fontSize: '0.78rem' }}>{log.ip_address || '-'}</td>
                    <td className="mono" style={{ fontSize: '0.75rem', color: 'var(--soft)' }}>
                      {log.metadata_json || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Authenticated Slip Image Modal */}
      {slipModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Slip Preview">
          <div className="modal-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', gap: '0.5rem', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.1rem', color: 'var(--teal-dark)' }}>
                {t('หลักฐานสลิปโอนเงิน', 'Transfer Slip')} — <span className="mono">{slipModal.paymentRef}</span>
              </h2>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleRescanSlip}
                  disabled={rescanBusy}
                >
                  <ScanLine size={14} />
                  <span>{rescanBusy ? t('กำลังสแกน...', 'Scanning...') : t('สแกน OCR ซ้ำ', 'Re-scan Slip (Gemini OCR)')}</span>
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSlipModal(null)}>
                  {t('ปิด', 'Close')}
                </button>
              </div>
            </div>
            {rescanNote && (
              <div className="alert alert-warn" style={{ marginBottom: '0.75rem' }}>
                <AlertTriangle size={15} />
                <span>{rescanNote}</span>
              </div>
            )}
            {slipModal.ocr && (
              <div
                style={{
                  marginBottom: '0.75rem',
                  padding: '0.75rem',
                  background: 'var(--ivory)',
                  border: `1px solid ${slipModal.ocr.verifiedForAdminReview ? '#0D6E4E' : '#C85A32'}`,
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.82rem',
                }}
              >
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
                  <span className={`badge ${slipModal.ocr.promptPayMatched ? 'badge-success' : 'badge-danger'}`}>
                    {slipModal.ocr.promptPayMatched
                      ? `PromptPay ${slipModal.ocr.expectedPromptPayDisplay || '061-410-7730'} Matched (${slipModal.ocr.promptPayMatchType})`
                      : `PromptPay Mismatch (${slipModal.ocr.receiverAccount || 'Not detected'})`}
                  </span>
                  <span className={`badge ${slipModal.ocr.amountMatched ? 'badge-success' : 'badge-warn'}`}>
                    {slipModal.ocr.amountMatched
                      ? `${slipModal.ocr.extractedAmount} THB OK`
                      : `Amount: ${slipModal.ocr.extractedAmount ?? '-'} THB`}
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.35rem 0.75rem', color: 'var(--text)' }}>
                  <div><strong>{t('บัญชีปลายทาง:', 'Receiver Acct:')}</strong> <span className="mono">{slipModal.ocr.receiverAccount || '-'}</span></div>
                  <div><strong>{t('ชื่อผู้รับ:', 'Receiver Name:')}</strong> {slipModal.ocr.receiverName || '-'}</div>
                  <div><strong>{t('ธนาคาร:', 'Bank:')}</strong> {slipModal.ocr.bankName || '-'}</div>
                  <div><strong>{t('เลขธุรกรรม:', 'Ref ID:')}</strong> <span className="mono">{slipModal.ocr.transRef || '-'}</span></div>
                  <div><strong>{t('ผู้โอน:', 'Sender:')}</strong> {slipModal.ocr.senderName || '-'}</div>
                  <div><strong>{t('วัน-เวลา:', 'Date/Time:')}</strong> <span className="mono">{slipModal.ocr.dateTime || '-'}</span></div>
                </div>
              </div>
            )}
            {slipLoading || !slipModal.src ? (
              <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--soft)' }}>
                {t('กำลังโหลดภาพสลิป...', 'Loading transfer slip image...')}
              </div>
            ) : (
              <img
                src={slipModal.src}
                alt={`Bank slip for ${slipModal.paymentRef}`}
                style={{ width: '100%', maxHeight: '62vh', objectFit: 'contain', border: '1px solid var(--line)' }}
              />
            )}
          </div>
        </div>
      )}

      {/* Edit Learner Modal */}
      {editTarget && editForm && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Edit Learner Info">
          <div className="modal-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h2 style={{ fontSize: '1.1rem', color: 'var(--teal-dark)' }}>
                {t('แก้ไขข้อมูลผู้เรียน', 'Edit Learner Profile')}
              </h2>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setEditTarget(null);
                  setEditForm(null);
                }}
              >
                {t('ปิด', 'Close')}
              </button>
            </div>

            {editTarget.certStatus === 'ACTIVE' && (
              <div className="alert alert-warn" style={{ marginBottom: '0.85rem', fontSize: '0.82rem' }}>
                <AlertTriangle size={16} style={{ flexShrink: 0 }} />
                <span>
                  {t(
                    `ผู้เรียนมีใบประกาศฯ (${editTarget.certCode}) อยู่แล้ว หากแก้ไขชื่อ-นามสกุลหรือสถานประกอบการ ระบบจะอัปเดตและลงลายเซ็นดิจิทัลบนใบประกาศฯ ให้อัตโนมัติ`,
                    `This learner has an active certificate (${editTarget.certCode}). Changing their name or organization will automatically update and re-sign their certificate.`
                  )}
                </span>
              </div>
            )}

            {editError && (
              <div className="alert alert-danger" role="alert" style={{ marginBottom: '0.85rem' }}>
                <AlertTriangle size={16} />
                <span>{editError}</span>
              </div>
            )}

            <form onSubmit={handleEditLearnerSubmit} className="form-grid">
              <div className="form-grid form-grid-2">
                <div className="field">
                  <label htmlFor="edit-name-th">{t('ชื่อ-นามสกุล (ภาษาไทย)', 'Full Name (Thai)')}</label>
                  <input
                    id="edit-name-th"
                    type="text"
                    required
                    minLength={2}
                    value={editForm.fullNameTh}
                    onChange={(e) => setEditForm({ ...editForm, fullNameTh: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="edit-name-en">{t('ชื่อ-นามสกุล (ภาษาอังกฤษ)', 'Full Name (English)')}</label>
                  <input
                    id="edit-name-en"
                    type="text"
                    required
                    minLength={2}
                    pattern="[A-Za-z.\-'\s]+"
                    value={editForm.fullNameEn}
                    onChange={(e) => setEditForm({ ...editForm, fullNameEn: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid form-grid-2">
                <div className="field">
                  <label htmlFor="edit-email">{t('อีเมลเข้าสู่ระบบ', 'Login Email')}</label>
                  <input
                    id="edit-email"
                    type="email"
                    required
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="edit-phone">{t('เบอร์โทรศัพท์', 'Phone Number')}</label>
                  <input
                    id="edit-phone"
                    type="tel"
                    required
                    minLength={9}
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-grid form-grid-2">
                <div className="field">
                  <label htmlFor="edit-org">{t('ชื่อร้าน / สถานประกอบการ', 'Workplace / Organization')}</label>
                  <input
                    id="edit-org"
                    type="text"
                    required
                    value={editForm.organization}
                    onChange={(e) => setEditForm({ ...editForm, organization: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="edit-biz">{t('ประเภทธุรกิจ', 'Business Type')}</label>
                  <select
                    id="edit-biz"
                    value={editForm.businessType}
                    onChange={(e) => setEditForm({ ...editForm, businessType: e.target.value })}
                  >
                    <option value="restaurant">{t('ร้านอาหาร', 'Restaurant')}</option>
                    <option value="cafe">{t('คาเฟ่ / เครื่องดื่ม', 'Cafe / Beverage')}</option>
                    <option value="hotel">{t('โรงแรม / รีสอร์ต', 'Hotel / Resort')}</option>
                    <option value="catering">{t('จัดเลี้ยง / ครัวกลาง', 'Catering / Central Kitchen')}</option>
                    <option value="bakery">{t('เบเกอรี่', 'Bakery')}</option>
                    <option value="other">{t('อื่นๆ', 'Other')}</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="edit-new-password">
                  {t('ตั้งรหัสผ่านชั่วคราวใหม่ (เว้นว่างไว้หากไม่ต้องการเปลี่ยน)', 'Reset Temporary Password (leave blank to keep current)')}
                </label>
                <input
                  id="edit-new-password"
                  type="text"
                  autoComplete="off"
                  value={editForm.newPassword}
                  onChange={(e) => setEditForm({ ...editForm, newPassword: e.target.value })}
                  placeholder={t('อย่างน้อย 10 ตัวอักษร (ตัวพิมพ์ใหญ่ เล็ก ตัวเลข สัญลักษณ์)', '10+ chars with upper, lower, digit, symbol')}
                />
              </div>

              {(editTarget.isLocked || editTarget.failedLoginAttempts > 0) && (
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.86rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={editForm.unlockAccount}
                    onChange={(e) => setEditForm({ ...editForm, unlockAccount: e.target.checked })}
                  />
                  <span>
                    {t(
                      'ปลดล็อกบัญชีและรีเซ็ตจำนวนครั้งที่เข้าสู่ระบบผิดพลาด',
                      'Unlock account and clear failed login attempts'
                    )}
                  </span>
                </label>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.25rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setEditTarget(null);
                    setEditForm(null);
                  }}
                >
                  {t('ยกเลิก', 'Cancel')}
                </button>
                <button type="submit" className="btn btn-primary" disabled={editSaving}>
                  <CheckCircle2 size={15} />
                  <span>{editSaving ? t('กำลังบันทึก...', 'Saving...') : t('บันทึกการเปลี่ยนแปลง', 'Save Changes')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Reject Slip">
          <div className="modal-panel">
            <h2 style={{ fontSize: '1.1rem', color: 'var(--danger)', marginBottom: '0.75rem' }}>
              {t('ปฏิเสธสลิปโอนเงิน', 'Reject Payment Slip')} ({rejectTarget.paymentRef})
            </h2>
            <form onSubmit={handleRejectSubmit} className="form-grid">
              <div className="field">
                <label htmlFor="reject-reason-input">{t('ระบุเหตุผล (จะแสดงให้ผู้เรียนและแจ้งทาง LINE)', 'Reason (shown to learner)')}</label>
                <textarea
                  id="reject-reason-input"
                  rows={3}
                  required
                  minLength={4}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder={t('เช่น ยอดโอนไม่ครบ 500 บาท หรือภาพสลิปไม่ชัดเจน', 'e.g., Transfer amount is below 500 THB or slip image is unreadable')}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setRejectTarget(null)}>
                  {t('ยกเลิก', 'Cancel')}
                </button>
                <button type="submit" className="btn btn-danger">
                  {t('ยืนยันการปฏิเสธ', 'Confirm Rejection')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
