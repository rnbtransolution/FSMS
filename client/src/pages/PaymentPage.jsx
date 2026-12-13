import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Upload,
} from 'lucide-react';
import { apiFetch } from '../lib/api.js';
import { useLang } from '../context/LangContext.jsx';

export default function PaymentPage({ onRefreshOverview, onGoToCertificate }) {
  const { t } = useLang();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const [form, setForm] = useState({
    bankName: 'ธนาคารกสิกรไทย (KBank)',
    bankTransRef: '',
    transferAmount: '500',
    transferDatetime: new Date().toISOString().slice(0, 16),
    senderName: '',
    noteFromLearner: '',
  });
  const [slipFile, setSlipFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadPayment = async () => {
    try {
      const res = await apiFetch('/api/payments/me');
      setData(res);
      setForm((prev) => ({
        ...prev,
        transferAmount: String(res.payment.amountThb || 500),
      }));
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayment();
  }, []);

  const handleCopyRef = async () => {
    if (!data?.payment?.paymentRef) return;
    try {
      await navigator.clipboard.writeText(data.payment.paymentRef);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('bankName', form.bankName);
      fd.append('bankTransRef', form.bankTransRef);
      fd.append('transferAmount', form.transferAmount);
      fd.append('transferDatetime', form.transferDatetime);
      fd.append('senderName', form.senderName);
      fd.append('noteFromLearner', form.noteFromLearner);
      if (slipFile) {
        fd.append('slipImage', slipFile);
      }

      await apiFetch('/api/payments/notify-slip', {
        method: 'POST',
        body: fd,
        isFormData: true,
      });

      setSuccessMsg(
        t(
          'บันทึกข้อมูลการโอนเงินเรียบร้อยแล้ว กรุณาส่งภาพสลิปพร้อมรหัสอ้างอิงที่ LINE OA @rnbtransolution เพื่อให้เจ้าหน้าที่ตรวจสอบและปลดล็อกใบประกาศนียบัตร',
          'Transfer details recorded. Please also send your slip image and reference code to LINE OA @rnbtransolution so our team can verify and unlock your certificate.'
        )
      );
      await loadPayment();
      await onRefreshOverview();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="card" aria-busy="true">
        {t('กำลังโหลดข้อมูลการชำระเงิน...', 'Loading payment details...')}
      </div>
    );
  }

  const payment = data?.payment;
  const info = data?.transferInstructions;
  if (!payment || !info) return null;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="kicker">{t('การชำระค่าลงทะเบียนผ่านการโอนเงินธนาคาร', 'BANK TRANSFER & LINE OA SLIP VERIFICATION')}</div>
          <h1>{t('ชำระค่าลงทะเบียนและส่งสลิปทาง LINE OA', 'Bank Transfer & Slip Verification')}</h1>
          <p>
            {t(
              'การดาวน์โหลดใบประกาศนียบัตรต้องผ่านการตรวจสอบสลิปโอนเงินโดยทีมงาน R&B Transolution ทาง LINE OA ก่อนทุกครั้ง (ระบบปิดล็อกการดาวน์โหลดฝั่งเซิร์ฟเวอร์จนกว่าจะยืนยันยอดสำเร็จ)',
              'Certificate downloads remain server-locked until your bank transfer slip is verified via R&B Transolution LINE OA.'
            )}
          </p>
        </div>

        <div>
          {payment.status === 'VERIFIED' && (
            <span className="badge badge-success">
              <CheckCircle2 size={14} />
              {t('ยืนยันการชำระเงินแล้ว', 'Payment Verified')}
            </span>
          )}
          {payment.status === 'PENDING_VERIFICATION' && (
            <span className="badge badge-warn">
              <Clock size={14} />
              {t('รอเจ้าหน้าที่ตรวจสอบสลิป', 'Pending Verification')}
            </span>
          )}
          {payment.status === 'UNPAID' && (
            <span className="badge badge-teal">{t('ยังไม่ชำระเงิน', 'Awaiting Payment')}</span>
          )}
          {payment.status === 'REJECTED' && (
            <span className="badge badge-danger">
              <AlertTriangle size={14} />
              {t('สลิปไม่ผ่านการตรวจสอบ', 'Slip Rejected')}
            </span>
          )}
        </div>
      </div>

      {payment.status === 'VERIFIED' && (
        <div className="alert alert-success" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <CheckCircle2 size={18} />
            <span>
              {t(
                'การชำระเงินของคุณได้รับการยืนยันเรียบร้อยแล้ว หากสอบผ่านเกณฑ์ ≥ 85% สามารถดาวน์โหลดใบประกาศนียบัตรได้ทันที',
                'Your bank transfer has been verified. Once you meet the 85% exam threshold, you can download your PDF certificate immediately.'
              )}
            </span>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={onGoToCertificate}>
            <Award size={15} />
            <span>{t('ไปที่หน้าใบประกาศนียบัตร', 'Go to Certificate')}</span>
          </button>
        </div>
      )}

      {payment.status === 'REJECTED' && (
        <div className="alert alert-danger" role="alert">
          <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>{t('สลิปก่อนหน้าไม่ผ่านการตรวจสอบ:', 'Previous slip could not be verified:')}</strong>{' '}
            {payment.rejectionReason || t('กรุณาตรวจสอบยอดโอนและส่งสลิปใหม่อีกครั้ง', 'Please check transfer details and resubmit.')}
          </div>
        </div>
      )}

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <section className="card card-accent">
          <div className="kicker">{t('ขั้นตอนที่ 1 • โอนเงินเข้าบัญชีบริษัท', 'STEP 1 • BANK TRANSFER DETAILS')}</div>
          <h2 style={{ fontSize: '1.15rem', color: 'var(--teal-dark)', marginBottom: '0.75rem' }}>
            {t('รายละเอียดบัญชีและรหัสอ้างอิงเฉพาะของคุณ', 'Account Details & Unique Payment Reference')}
          </h2>

          <div className="ref-code-box">
            <div>
              <div style={{ fontSize: '0.7rem', color: '#A6CBD2', fontFamily: 'var(--body)', letterSpacing: 0 }}>
                {t('รหัสอ้างอิง (ระบุในช่องบันทึกช่วยจำเมื่อโอนเงินและแจ้งทาง LINE)', 'Payment Reference (Include in Bank Memo & LINE Chat)')}
              </div>
              <span>{payment.paymentRef}</span>
            </div>
            <button type="button" className="btn btn-accent btn-sm" onClick={handleCopyRef}>
              <Copy size={14} />
              <span>{copied ? t('คัดลอกแล้ว', 'Copied') : t('คัดลอก', 'Copy')}</span>
            </button>
          </div>

          <table className="bank-detail-table">
            <tbody>
              <tr>
                <th>{t('ธนาคาร', 'Bank')}</th>
                <td>{info.bankName}</td>
              </tr>
              <tr>
                <th>{t('ชื่อบัญชี', 'Account Name')}</th>
                <td>{info.accountName}</td>
              </tr>
              <tr>
                <th>{t('เลขที่บัญชี', 'Account Number')}</th>
                <td className="mono">{info.accountNumber}</td>
              </tr>
              {info.promptPayId && (
                <tr>
                  <th>PromptPay</th>
                  <td className="mono">{info.promptPayId}</td>
                </tr>
              )}
              <tr>
                <th>{t('ยอดชำระค่าลงทะเบียน', 'Course Fee')}</th>
                <td style={{ color: 'var(--terracotta)', fontSize: '1.05rem' }}>
                  {info.amountThb.toLocaleString('th-TH')}.00 {t('บาท', 'THB')}
                </td>
              </tr>
            </tbody>
          </table>

          <p className="field-hint" style={{ marginTop: '0.85rem', marginBottom: 0 }}>
            {t(
              'อบรมพนักงานเป็นกลุ่มสำหรับร้านอาหาร คาเฟ่ หรือโรงแรม สามารถสอบถามอัตราค่าบริการแบบกลุ่มได้ทาง LINE OA',
              'Training a full restaurant, cafe, or hotel team? Contact us on LINE OA for corporate group pricing.'
            )}
          </p>
        </section>

        <section className="card card-terracotta">
          <div className="kicker">{t('ขั้นตอนที่ 2 • ส่งสลิปยืนยันทาง LINE OA', 'STEP 2 • SEND SLIP TO LINE OA')}</div>
          <div className="line-qr-card">
            <h2 style={{ fontSize: '1.1rem', color: 'var(--teal-dark)' }}>
              LINE Official Account: <span className="mono">{info.lineOaId}</span>
            </h2>
            <img src={info.lineQrPath} alt="R&B Transolution LINE Official Account QR Code" />
            <p style={{ fontSize: '0.86rem', color: 'var(--text)', margin: '0 0 0.85rem' }}>
              {t(
                `1) สแกน QR หรือเพิ่มเพื่อน ${info.lineOaId}\n2) พิมพ์รหัสอ้างอิง ${payment.paymentRef}\n3) ส่งรูปสลิปโอนเงินในแชต เพื่อให้ระบบและทีมงานตรวจสอบและปลดล็อกใบประกาศนียบัตร`,
                `1) Add ${info.lineOaId} on LINE\n2) Send your reference code ${payment.paymentRef}\n3) Send your bank transfer slip image for verification and instant certificate unlock.`
              )}
            </p>
            <a
              href={info.lineOaAddUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              <ExternalLink size={15} />
              <span>{t('เปิด LINE OA @rnbtransolution', 'Open LINE OA @rnbtransolution')}</span>
            </a>
          </div>
        </section>
      </div>

      {payment.status !== 'VERIFIED' && (
        <section className="card">
          <div className="kicker">{t('ขั้นตอนที่ 3 (เสริม) • แจ้งรายละเอียดการโอนในระบบ', 'OPTIONAL • LOG TRANSFER DETAILS FOR FASTER MATCHING')}</div>
          <h2 style={{ fontSize: '1.15rem', color: 'var(--teal-dark)', marginBottom: '0.35rem' }}>
            {t('บันทึกเลขที่อ้างอิงสลิปในระบบผู้เรียน', 'Submit Transfer Reference & Backup Slip Copy')}
          </h2>
          <p style={{ color: 'var(--soft)', marginTop: 0, marginBottom: '1rem', fontSize: '0.88rem' }}>
            {t(
              'การบันทึกข้อมูลที่นี่ช่วยให้เจ้าหน้าที่เทียบสลิปที่ส่งทาง LINE OA ได้รวดเร็วขึ้น ระบบจะตรวจสอบไฟล์ภาพและป้องกันการใช้สลิปซ้ำโดยอัตโนมัติ',
              'Recording your transfer reference here speeds up reconciliation with the slip you send to LINE OA. Duplicate slips and transaction IDs are automatically rejected.'
            )}
          </p>

          {errorMsg && (
            <div className="alert alert-danger" role="alert">
              <AlertTriangle size={17} />
              <span>{errorMsg}</span>
            </div>
          )}
          {successMsg && (
            <div className="alert alert-success" role="status">
              <CheckCircle2 size={17} />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="form-grid">
            <div className="form-grid form-grid-2">
              <div className="field">
                <label htmlFor="pay-bank">{t('ธนาคารต้นทางที่โอน', 'Originating Bank')}</label>
                <input
                  id="pay-bank"
                  type="text"
                  required
                  value={form.bankName}
                  onChange={(e) => setForm({ ...form, bankName: e.target.value })}
                />
              </div>

              <div className="field">
                <label htmlFor="pay-ref">{t('เลขที่รายการบนสลิป (Transaction Ref)', 'Bank Transaction Reference ID')}</label>
                <input
                  id="pay-ref"
                  type="text"
                  required
                  value={form.bankTransRef}
                  onChange={(e) => setForm({ ...form, bankTransRef: e.target.value })}
                  placeholder="e.g. 20261207143025001234"
                />
              </div>
            </div>

            <div className="form-grid form-grid-2">
              <div className="field">
                <label htmlFor="pay-amount">{t('จำนวนเงินที่โอน (บาท)', 'Transfer Amount (THB)')}</label>
                <input
                  id="pay-amount"
                  type="number"
                  min={info.amountThb}
                  step="0.01"
                  required
                  value={form.transferAmount}
                  onChange={(e) => setForm({ ...form, transferAmount: e.target.value })}
                />
              </div>

              <div className="field">
                <label htmlFor="pay-dt">{t('วันและเวลาที่โอนเงิน', 'Transfer Date & Time')}</label>
                <input
                  id="pay-dt"
                  type="datetime-local"
                  required
                  value={form.transferDatetime}
                  onChange={(e) => setForm({ ...form, transferDatetime: e.target.value })}
                />
              </div>
            </div>

            <div className="form-grid form-grid-2">
              <div className="field">
                <label htmlFor="pay-sender">{t('ชื่อบัญชีผู้โอน', 'Sender Account Name')}</label>
                <input
                  id="pay-sender"
                  type="text"
                  required
                  value={form.senderName}
                  onChange={(e) => setForm({ ...form, senderName: e.target.value })}
                />
              </div>

              <div className="field">
                <label htmlFor="pay-file">{t('แนบภาพสลิปสำรอง (JPG/PNG/WEBP ไม่เกิน 5 MB)', 'Backup Slip Image (JPG/PNG/WEBP, max 5 MB)')}</label>
                <input
                  id="pay-file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setSlipFile(e.target.files?.[0] || null)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="pay-note">{t('หมายเหตุเพิ่มเติม (ถ้ามี)', 'Additional Note (Optional)')}</label>
              <input
                id="pay-note"
                type="text"
                value={form.noteFromLearner}
                onChange={(e) => setForm({ ...form, noteFromLearner: e.target.value })}
                placeholder={t('เช่น ส่งสลิปใน LINE OA แล้วในชื่อ ...', 'e.g. Sent slip on LINE OA under display name ...')}
              />
            </div>

            <div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Upload size={16} />
                <span>
                  {submitting
                    ? t('กำลังบันทึกข้อมูล...', 'Submitting...')
                    : t('แจ้งยืนยันการโอนเงิน', 'Submit Transfer Notification')}
                </span>
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
