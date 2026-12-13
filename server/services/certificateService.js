import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import QRCode from 'qrcode';
import { config } from '../config.js';
import { CURRICULUM_MODULES } from '../data/curriculum.js';

const execFileAsync = promisify(execFile);

const ASSETS_DIR = path.resolve(import.meta.dirname, '../assets');

function loadAssetDataUri(fileName, mimeType) {
  const fullPath = path.join(ASSETS_DIR, fileName);
  const buf = fs.readFileSync(fullPath);
  return `data:${mimeType};base64,${buf.toString('base64')}`;
}

const HORIZONTAL_LOGO_URI = loadAssetDataUri('rb-crest-horizontal-teal.svg', 'image/svg+xml');
const EMBLEM_LOGO_URI = loadAssetDataUri('rb-crest-emblem-teal.svg', 'image/svg+xml');
const SIGNATURE_URI = loadAssetDataUri('md-signature.png', 'image/png');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateTh(iso) {
  return new Date(iso).toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatDateEn(iso) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Build standalone R&B Transolution Brand CI 2.0 A4 Landscape Certificate HTML.
 * All dynamic fields are strictly HTML-escaped; all brand assets are embedded as data URIs.
 */
export async function buildCertificateHtml(cert, lang = 'bilingual') {
  const verifyUrl = `${config.publicBaseUrl}/verify/${encodeURIComponent(cert.cert_code)}`;
  const qrSvg = await QRCode.toString(verifyUrl, {
    type: 'svg',
    margin: 1,
    width: 140,
    color: { dark: '#0D252A', light: '#FFFFFF' },
  });
  const qrDataUri = `data:image/svg+xml;base64,${Buffer.from(qrSvg, 'utf8').toString('base64')}`;

  const isThaiPrimary = lang === 'th' || lang === 'bilingual';
  const nameTh = escapeHtml(cert.recipient_name_th);
  const nameEn = escapeHtml(cert.recipient_name_en);
  const org = escapeHtml(cert.organization || '');
  const certCode = escapeHtml(cert.cert_code);
  const score = Number(cert.score_percent);
  const dateTh = escapeHtml(formatDateTh(cert.issued_at));
  const dateEn = escapeHtml(formatDateEn(cert.issued_at));
  const sealShort = escapeHtml(String(cert.hmac_signature || '').slice(0, 16).toUpperCase());

  const primaryName = lang === 'en' ? nameEn : nameTh;
  const secondaryName = lang === 'en' ? nameTh : nameEn;

  const kickerHtml =
    lang === 'en'
      ? '<span>CERTIFICATE OF COMPLETION</span>'
      : '<span class="th-no-track">ประกาศนียบัตรรับรองการผ่านการอบรม</span><span>&bull;</span><span>CERTIFICATE OF COMPLETION</span>';

  const introText =
    lang === 'en'
      ? 'This certificate is officially awarded to'
      : 'ประกาศนียบัตรฉบับนี้ให้ไว้เพื่อรับรองว่า';

  const completionText =
    lang === 'en'
      ? 'has successfully completed the online curriculum and passed the standardized assessment (minimum 85% threshold) for'
      : 'ได้ผ่านการอบรมออนไลน์และสอบผ่านเกณฑ์มาตรฐาน (คะแนนขั้นต่ำ 85%) ในหลักสูตร';

  const courseTitleMain =
    lang === 'en'
      ? 'Online Food Handler Training Program'
      : 'หลักสูตรผู้สัมผัสอาหารออนไลน์ (Food Handler Program)';

  const modulesText =
    lang === 'en'
      ? 'Personal Hygiene  |  Cross-Contamination Prevention  |  Temperature Control & Storage  |  Cleaning & Sanitizing'
      : 'สุขอนามัยส่วนบุคคล  |  การป้องกันการปนเปื้อน  |  การควบคุมอุณหภูมิและการเก็บรักษา  |  การทำความสะอาดและฆ่าเชื้อ';

  const issuedLine =
    lang === 'en'
      ? `Issued on ${dateEn}`
      : `ให้ไว้ ณ วันที่ ${dateTh} (${dateEn})`;

  const signatoryName = lang === 'en' ? 'Itthirat Naewla' : 'นายอิทธิรัตน์ แนวหล่า';
  const signatoryRole =
    lang === 'en'
      ? 'Managing Director, R&B Transolution'
      : 'กรรมการผู้จัดการ · อาร์แอนด์บี ทานโซลูชั่น (R&B Transolution)';

  return `<!doctype html>
<html lang="${isThaiPrimary ? 'th' : 'en'}">
<head>
<meta charset="utf-8" />
<title>Certificate ${certCode} — R&amp;B Transolution</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anuphan:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
<style>
  @page {
    size: 297mm 210mm;
    margin: 0;
  }
  :root {
    --teal: #01687B;
    --teal-dark: #014855;
    --sage: #4E8D99;
    --mist: #A6CBD2;
    --terracotta: #C85A32;
    --ivory: #F6FAFA;
    --tint: #EDF5F7;
    --ink: #0D252A;
    --text: #2A4348;
    --soft: #5F7A80;
    --line: #D6E4E7;
    --head: 'Plus Jakarta Sans', 'Anuphan', -apple-system, BlinkMacSystemFont, sans-serif;
    --body: 'Anuphan', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    --mono: 'JetBrains Mono', ui-monospace, monospace;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 297mm;
    height: 210mm;
    background: #ffffff;
    font-family: var(--body);
    color: var(--ink);
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
    overflow: hidden;
  }
  .sheet {
    position: relative;
    width: 297mm;
    height: 210mm;
    background: #ffffff;
    padding: 8.5mm;
    overflow: hidden;
  }
  .outer-frame {
    position: relative;
    width: 100%;
    height: 100%;
    background: var(--ivory);
    border: 1.8pt solid var(--teal);
    padding: 2.2mm;
    display: flex;
    flex-direction: column;
  }
  .inner-frame {
    position: relative;
    flex: 1;
    background: #ffffff;
    border: 0.7pt solid var(--mist);
    padding: 10mm 14mm 9mm 17mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
  }
  /* Signature R&B Transolution Architectural Spine */
  .spine-teal {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 5.5mm;
    background: var(--teal);
  }
  .spine-accent {
    position: absolute;
    left: 5.5mm;
    top: 0;
    bottom: 0;
    width: 1.4mm;
    background: var(--terracotta);
  }
  /* Subtle geometric corner motif (Brand CI slanted pillars) */
  .corner-motif {
    position: absolute;
    right: -4mm;
    top: -4mm;
    width: 52mm;
    height: 52mm;
    opacity: 0.06;
    pointer-events: none;
  }
  .watermark-emblem {
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    width: 96mm;
    opacity: 0.04;
    pointer-events: none;
  }
  /* Header Row */
  .cert-header {
    position: relative;
    z-index: 2;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 5mm;
    border-bottom: 0.8pt solid var(--line);
  }
  .brand-logo {
    height: 12.5mm;
    width: auto;
    display: block;
  }
  .header-meta {
    text-align: right;
  }
  .meta-tag {
    display: inline-block;
    font-family: var(--head);
    font-size: 7.2pt;
    font-weight: 700;
    letter-spacing: 0.14em;
    color: var(--teal);
    background: var(--tint);
    border: 0.6pt solid var(--mist);
    padding: 1.4mm 3.4mm;
    margin-bottom: 1.6mm;
  }
  .meta-id {
    font-family: var(--mono);
    font-size: 8.4pt;
    font-weight: 600;
    color: var(--ink);
  }
  /* Body Content */
  .cert-body {
    position: relative;
    z-index: 2;
    text-align: center;
    padding: 3mm 8mm 2mm;
  }
  .kicker {
    display: inline-flex;
    align-items: center;
    gap: 2.5mm;
    font-family: var(--head);
    font-size: 8.6pt;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: var(--terracotta);
    margin-bottom: 3.5mm;
  }
  .kicker-bar {
    width: 8mm;
    height: 1.2pt;
    background: var(--terracotta);
  }
  .th-no-track {
    letter-spacing: 0 !important;
  }
  .intro-line {
    font-size: 10.5pt;
    color: var(--soft);
    font-weight: 500;
    margin-bottom: 2.5mm;
  }
  .recipient-primary {
    font-family: var(--head);
    font-size: 27pt;
    font-weight: 700;
    color: var(--teal-dark);
    line-height: 1.2;
    margin-bottom: 1mm;
  }
  .recipient-secondary {
    font-family: var(--head);
    font-size: 13pt;
    font-weight: 600;
    color: var(--sage);
    margin-bottom: 1.8mm;
  }
  .recipient-org {
    font-size: 9.8pt;
    color: var(--text);
    font-weight: 500;
    margin-bottom: 4.5mm;
  }
  .name-rule {
    width: 118mm;
    height: 1.2pt;
    background: linear-gradient(90deg, transparent, var(--mist) 18%, var(--teal) 50%, var(--mist) 82%, transparent);
    margin: 0 auto 4.5mm;
  }
  .completion-lead {
    font-size: 10pt;
    color: var(--text);
    margin-bottom: 2mm;
  }
  .course-title {
    font-family: var(--head);
    font-size: 16.5pt;
    font-weight: 700;
    color: var(--teal);
    line-height: 1.3;
    margin-bottom: 2.6mm;
  }
  .modules-strip {
    display: inline-block;
    font-size: 8.2pt;
    color: var(--text);
    background: var(--ivory);
    border: 0.6pt solid var(--line);
    padding: 1.8mm 5mm;
    margin-bottom: 4.5mm;
  }
  .metrics-row {
    display: flex;
    justify-content: center;
    gap: 5mm;
  }
  .metric-chip {
    display: inline-flex;
    align-items: center;
    gap: 2mm;
    border: 0.7pt solid var(--line);
    background: #ffffff;
    padding: 1.6mm 4mm;
    font-size: 8.3pt;
    color: var(--text);
  }
  .metric-chip strong {
    color: var(--teal-dark);
    font-family: var(--head);
    font-weight: 700;
  }
  .metric-chip.accent strong {
    color: var(--terracotta);
  }
  /* Footer Row */
  .cert-footer {
    position: relative;
    z-index: 2;
    display: grid;
    grid-template-columns: 1.25fr 0.6fr 1.15fr;
    align-items: end;
    gap: 6mm;
    padding-top: 4.5mm;
    border-top: 0.8pt solid var(--line);
  }
  .verify-box {
    display: flex;
    align-items: center;
    gap: 3.5mm;
  }
  .qr-frame {
    width: 24mm;
    height: 24mm;
    padding: 1.2mm;
    border: 0.7pt solid var(--mist);
    background: #ffffff;
    flex-shrink: 0;
  }
  .qr-frame img {
    width: 100%;
    height: 100%;
    display: block;
  }
  .verify-text {
    font-size: 7.2pt;
    line-height: 1.5;
    color: var(--soft);
  }
  .verify-text .v-title {
    font-family: var(--head);
    font-size: 7.4pt;
    font-weight: 700;
    color: var(--teal);
    letter-spacing: 0.08em;
    margin-bottom: 0.6mm;
  }
  .verify-text .v-mono {
    font-family: var(--mono);
    font-size: 7pt;
    color: var(--ink);
  }
  .seal-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    padding-bottom: 1mm;
  }
  .seal-ring {
    width: 24mm;
    height: 24mm;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .seal-ring img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .seal-caption {
    font-family: var(--head);
    font-size: 6.2pt;
    font-weight: 700;
    letter-spacing: 0.14em;
    color: var(--teal);
    margin-top: 1.4mm;
  }
  .signature-block {
    text-align: center;
  }
  .sig-img-wrap {
    height: 15mm;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    margin-bottom: 1mm;
  }
  .sig-img-wrap img {
    max-height: 15mm;
    max-width: 48mm;
    object-fit: contain;
    mix-blend-mode: multiply;
  }
  .sig-line {
    width: 66mm;
    height: 0.8pt;
    background: var(--teal-dark);
    margin: 0 auto 1.6mm;
  }
  .sig-name {
    font-family: var(--head);
    font-size: 9.6pt;
    font-weight: 700;
    color: var(--ink);
  }
  .sig-role {
    font-size: 7.5pt;
    color: var(--soft);
    margin-top: 0.4mm;
  }
</style>
</head>
<body>
  <div class="sheet">
    <div class="outer-frame">
      <div class="inner-frame">
        <div class="spine-teal"></div>
        <div class="spine-accent"></div>

        <svg class="corner-motif" viewBox="0 0 200 200" aria-hidden="true">
          <polygon points="40,0 78,20 78,180 40,160" fill="#01687B"/>
          <polygon points="94,10 132,30 132,190 94,170" fill="#4E8D99"/>
          <polygon points="148,20 186,40 186,200 148,180" fill="#C85A32"/>
        </svg>

        <img class="watermark-emblem" src="${EMBLEM_LOGO_URI}" alt="" aria-hidden="true" />

        <header class="cert-header">
          <img class="brand-logo" src="${HORIZONTAL_LOGO_URI}" alt="R&amp;B Transolution" />
          <div class="header-meta">
            <div class="meta-tag">FOOD HANDLER ACCREDITATION • RNB-FH-101</div>
            <div class="meta-id">NO. ${certCode}</div>
          </div>
        </header>

        <main class="cert-body">
          <div class="kicker">
            <span class="kicker-bar"></span>
            ${kickerHtml}
            <span class="kicker-bar"></span>
          </div>

          <p class="intro-line">${introText}</p>
          <h1 class="recipient-primary">${primaryName}</h1>
          ${secondaryName && secondaryName !== primaryName ? `<div class="recipient-secondary">${secondaryName}</div>` : ''}
          ${org ? `<div class="recipient-org">${org}</div>` : ''}
          <div class="name-rule"></div>

          <p class="completion-lead">${completionText}</p>
          <h2 class="course-title">${courseTitleMain}</h2>
          <div class="modules-strip">${modulesText}</div>

          <div class="metrics-row">
            <div class="metric-chip accent">
              <span>${lang === 'en' ? 'Assessment Score' : 'ผลคะแนนสอบ'}:</span>
              <strong>${score}% (Pass ≥ 85%)</strong>
            </div>
            <div class="metric-chip">
              <span>${issuedLine}</span>
            </div>
            <div class="metric-chip">
              <span>${lang === 'en' ? 'Accredited Duration' : 'ชั่วโมงการอบรม'}:</span>
              <strong>${lang === 'en' ? `${config.courseTotalHours}.0 Hours (${CURRICULUM_MODULES.length} Modules)` : `${config.courseTotalHours} ชั่วโมง (${CURRICULUM_MODULES.length} บทเรียน)`}</strong>
            </div>
          </div>
        </main>

        <footer class="cert-footer">
          <div class="verify-box">
            <div class="qr-frame">
              <img src="${qrDataUri}" alt="Verification QR Code" />
            </div>
            <div class="verify-text">
              <div class="v-title">VERIFIED DIGITAL CREDENTIAL</div>
              <div>Scan QR to verify authenticity</div>
              <div class="v-mono">ID: ${certCode}</div>
              <div class="v-mono">SEAL: ${sealShort}</div>
              <div>LINE OA: ${escapeHtml(config.line.oaId)}</div>
            </div>
          </div>

          <div class="seal-center">
            <div class="seal-ring">
              <img src="${EMBLEM_LOGO_URI}" alt="R&amp;B Crest Official Seal" />
            </div>
            <div class="seal-caption">OFFICIAL SEAL</div>
          </div>

          <div class="signature-block">
            <div class="sig-img-wrap">
              <img src="${SIGNATURE_URI}" alt="Managing Director Signature" />
            </div>
            <div class="sig-line"></div>
            <div class="sig-name">${signatoryName}</div>
            <div class="sig-role">${signatoryRole}</div>
          </div>
        </footer>
      </div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Render the certificate HTML into an A4 Landscape PDF using Headless Chrome on the server.
 */
export async function renderCertificatePdfBuffer(cert, lang = 'bilingual') {
  if (!config.chromeExecutablePath) {
    throw new Error(
      'Headless Chrome/Chromium executable not found. Set CHROME_EXECUTABLE_PATH in .env.'
    );
  }

  const html = await buildCertificateHtml(cert, lang);
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rnb-cert-'));
  const htmlPath = path.join(workDir, `cert-${crypto.randomUUID()}.html`);
  const pdfPath = path.join(workDir, `cert-${crypto.randomUUID()}.pdf`);

  try {
    fs.writeFileSync(htmlPath, html, { encoding: 'utf8', mode: 0o600 });

    await execFileAsync(
      config.chromeExecutablePath,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--disable-extensions',
        '--disable-sync',
        '--print-to-pdf-no-header',
        `--print-to-pdf=${pdfPath}`,
        `file://${htmlPath}`,
      ],
      { timeout: 25000 }
    );

    return fs.readFileSync(pdfPath);
  } finally {
    try {
      fs.rmSync(workDir, { recursive: true, force: true });
    } catch {
      // ignore temp cleanup failure
    }
  }
}
