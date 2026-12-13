import fs from 'node:fs';
import { signCertificatePayload } from '../server/services/security.js';
import { renderCertificatePdfBuffer } from '../server/services/certificateService.js';

const issuedAt = new Date().toISOString();
const sampleCert = {
  cert_code: 'RNB-FH-2026-K8M4P2Q9',
  user_id: 'sample-user-001',
  recipient_name_th: 'นายสมชาย รักสุขอนามัย',
  recipient_name_en: 'Somchai Raksukhanamai',
  organization: 'Siam Heritage Kitchen & Cafe',
  score_percent: 95,
  issued_at: issuedAt,
};
sampleCert.hmac_signature = signCertificatePayload({
  certCode: sampleCert.cert_code,
  userId: sampleCert.user_id,
  recipientNameEn: sampleCert.recipient_name_en,
  scorePercent: sampleCert.score_percent,
  issuedAt: sampleCert.issued_at,
});

const outPdf = '/tmp/rnb-food-handler-sample-certificate.pdf';
const pdfBuffer = await renderCertificatePdfBuffer(sampleCert, 'bilingual');
fs.writeFileSync(outPdf, pdfBuffer);
console.log(`Rendered sample certificate PDF: ${outPdf} (${pdfBuffer.length} bytes)`);
