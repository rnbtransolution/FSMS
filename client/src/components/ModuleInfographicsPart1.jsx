import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Droplets,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useLang } from '../context/LangContext.jsx';

/* =====================================================================
   MODULE 1.1: Interactive 7-Step Handwashing Infographic + 20s Timer
   ===================================================================== */
export function HandwashingInfographic() {
  const { t } = useLang();
  const [secondsLeft, setSecondsLeft] = useState(20);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const steps = [
    { n: '01', th: 'ฝ่ามือถูฝ่ามือ', en: 'Palm to Palm', subTh: 'ฟอกสบู่ให้เกิดฟองทั่วฝ่ามือ', subEn: 'Lather soap across both palms' },
    { n: '02', th: 'ฝ่ามือถูหลังมือ', en: 'Back of Hands', subTh: 'สอดซอกนิ้วถูหลังมือทั้ง 2 ข้าง', subEn: 'Interlace over backs of both hands' },
    { n: '03', th: 'ฝ่ามือถูซอกนิ้ว', en: 'Between Fingers', subTh: 'ประกบฝ่ามือถูตามซอกนิ้วทุกนิ้ว', subEn: 'Rub palm-to-palm interlaced' },
    { n: '04', th: 'หลังนิ้วถูฝ่ามือ', en: 'Backs of Fingers', subTh: 'งอนิ้วเกี่ยวกันถูข้อนิ้วและหลังนิ้ว', subEn: 'Interlock knuckles and rub' },
    { n: '05', th: 'ถูรอบหัวแม่มือ', en: 'Thumbs Rotation', subTh: 'กำรอบนิ้วโป้งหมุนถูทั้ง 2 ข้าง', subEn: 'Clasp and rotate each thumb' },
    { n: '06', th: 'ปลายนิ้วถูฝ่ามือ', en: 'Fingertips & Nails', subTh: 'วนปลายนิ้วและซอกเล็บบนฝ่ามือ', subEn: 'Scrub fingertips on opposite palm' },
    { n: '07', th: 'ถูรอบข้อมือ', en: 'Wrists & Rinse', subTh: 'ฟอกรอบข้อมือ ล้างน้ำและเช็ดกระดาษ', subEn: 'Rub wrists, rinse & paper-dry' },
  ];

  const activeStepIdx = running ? Math.min(6, Math.floor(((20 - secondsLeft) / 20) * 7)) : -1;

  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INFOGRAPHIC 1.1</span>
          <h3>{t('มาตรฐานการล้างมือ 7 ขั้นตอน กรมอนามัย (20 วินาที)', '7-Step Handwashing Standard (20-Second Scrub)')}</h3>
        </div>
        <div className="timer-widget">
          <Droplets size={16} color="#01687B" />
          <span className="mono" style={{ fontWeight: 700, minWidth: 42 }}>
            {String(secondsLeft).padStart(2, '0')}s
          </span>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              if (secondsLeft === 0) setSecondsLeft(20);
              setRunning((r) => !r);
            }}
          >
            <Play size={13} />
            <span>{running ? t('หยุด', 'Pause') : t('ฝึกจับเวลา 20 วิ', 'Practice 20s')}</span>
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(20);
            }}
            aria-label="Reset 20s timer"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      <div className="step-visual-grid">
        {steps.map((s, idx) => (
          <div
            key={s.n}
            className={`step-visual-card ${activeStepIdx === idx ? 'highlight' : ''}`}
          >
            <div className="step-num-row">
              <span className="step-num">{s.n}</span>
              <svg viewBox="0 0 48 48" width="34" height="34" aria-hidden="true">
                <circle cx="24" cy="24" r="22" fill="#EDF5F7" stroke="#A6CBD2" strokeWidth="1.5" />
                <path
                  d="M15 27V18a2 2 0 0 1 4 0v5m0-7a2 2 0 0 1 4 0v7m0-6a2 2 0 0 1 4 0v6m0-4a2 2 0 0 1 4 0v8c0 5-3.5 9-8.5 9S15 32 15 27Z"
                  fill="none"
                  stroke={activeStepIdx === idx ? '#C85A32' : '#01687B'}
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="34" cy="14" r="3" fill="#C85A32" opacity="0.85" />
              </svg>
            </div>
            <strong>{t(s.th, s.en)}</strong>
            <span>{t(s.subTh, s.subEn)}</span>
          </div>
        ))}
      </div>

      <div className="trigger-strip">
        <strong style={{ color: 'var(--teal-dark)' }}>{t('จังหวะบังคับต้องล้างมือ:', 'Mandatory Wash Triggers:')}</strong>
        {[
          t('ก่อนเริ่มกะ', 'Start of Shift'),
          t('หลังเข้าห้องน้ำ', 'After Restroom'),
          t('หลังจับเนื้อ/ไข่ดิบ', 'After Raw Meat/Eggs'),
          t('หลังจับเงิน/มือถือ', 'After Cash/Phone'),
          t('หลังทิ้งขยะ', 'After Waste'),
          t('ก่อนสวมถุงมือใหม่', 'Before Gloving'),
        ].map((item) => (
          <span key={item} className="badge badge-teal">{item}</span>
        ))}
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 1.2: Interactive Head-to-Toe Attire & Grooming Anatomy
   ===================================================================== */
export function AttireAnatomyInfographic() {
  const { t } = useLang();
  const [selectedZone, setSelectedZone] = useState('head');

  const zones = {
    head: {
      labelTh: '1. ศีรษะและใบหน้า',
      labelEn: '1. Hair & Face',
      ruleTh: 'สวมหมวกหรือเน็ตคลุมผมให้มิดชิด 100% ทุกเส้น หากมีหนวดเคราต้องสวมที่ครอบเครา ไม่สวมต่างหูหลวม',
      ruleEn: '100% of hair enclosed inside a clean cap or hairnet. Use beard nets if applicable. No dangling earrings.',
    },
    uniform: {
      labelTh: '2. ชุดยูนิฟอร์มและผ้ากันเปื้อน',
      labelEn: '2. Clean Uniform & Apron',
      ruleTh: 'เสื้อผ้าสะอาดเปลี่ยนใหม่ทุกกะ ผ้ากันเปื้อนใช้เฉพาะในพื้นที่ครัว และต้องถอดแขวนไว้นอกห้องน้ำทุกครั้ง',
      ruleEn: 'Fresh uniform every shift. Dedicated kitchen apron must ALWAYS be removed before entering restrooms.',
    },
    hands: {
      labelTh: '3. มือ เล็บ และเครื่องประดับ',
      labelEn: '3. Hands, Nails & Jewelry',
      ruleTh: 'ตัดเล็บสั้น สะอาด ไม่ทาเล็บ ไม่ต่อเล็บเจล ถอดแหวน นาฬิกาข้อมือ และสร้อยข้อมือทุกชนิดก่อนเข้าครัว',
      ruleEn: 'Short, clean, unpolished nails with zero artificial extensions. Remove watches, bracelets, and rings.',
    },
    shoes: {
      labelTh: '4. รองเท้าหุ้มส้นกันลื่น',
      labelEn: '4. Closed-Toe Footwear',
      ruleTh: 'สวมรองเท้าหุ้มส้นพื้นกันลื่นเฉพาะในโซนทำงาน ป้องกันการลื่นล้ม น้ำร้อนลวก และลดการพาสิ่งสกปรกจากภายนอก',
      ruleEn: 'Closed-toe slip-resistant shoes dedicated to kitchen work protect against burns, falls, and outside soil.',
    },
  };

  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INFOGRAPHIC 1.2</span>
          <h3>{t('แผนภาพตรวจเช็กเครื่องแต่งกายผู้สัมผัสอาหาร (คลิกแต่ละจุด)', 'Head-to-Toe Food Handler Inspection (Click Any Checkpoint)')}</h3>
        </div>
      </div>

      <div className="anatomy-grid">
        <div className="anatomy-svg-box">
          <svg viewBox="0 0 240 270" width="100%" style={{ maxWidth: 230 }} role="img" aria-label="Food Handler Attire Diagram">
            {/* Chef Cap / Hairnet */}
            <path d="M90 42 C90 20, 150 20, 150 42 L146 54 L94 54 Z" fill={selectedZone === 'head' ? '#C85A32' : '#01687B'} />
            {/* Head */}
            <circle cx="120" cy="70" r="21" fill="#EDF5F7" stroke="#014855" strokeWidth="2" />
            {/* Torso / Uniform */}
            <path d="M78 102 Q120 92 162 102 L172 195 L68 195 Z" fill="#FFFFFF" stroke="#014855" strokeWidth="2" />
            {/* Apron */}
            <rect x="88" y="114" width="64" height="86" rx="4" fill={selectedZone === 'uniform' ? '#C85A32' : '#01687B'} opacity="0.9" />
            <line x1="94" y1="114" x2="94" y2="96" stroke="#014855" strokeWidth="2" />
            <line x1="146" y1="114" x2="146" y2="96" stroke="#014855" strokeWidth="2" />
            {/* Arms & Hands */}
            <path d="M78 106 L52 158 L66 165 L86 124" fill="#EDF5F7" stroke="#014855" strokeWidth="2" />
            <path d="M162 106 L188 158 L174 165 L154 124" fill="#EDF5F7" stroke="#014855" strokeWidth="2" />
            <circle cx="56" cy="166" r="10" fill={selectedZone === 'hands' ? '#C85A32' : '#4E8D99'} />
            <circle cx="184" cy="166" r="10" fill={selectedZone === 'hands' ? '#C85A32' : '#4E8D99'} />
            {/* Legs */}
            <rect x="92" y="198" width="20" height="44" fill="#2A4348" />
            <rect x="128" y="198" width="20" height="44" fill="#2A4348" />
            {/* Closed-toe shoes */}
            <rect x="84" y="242" width="32" height="14" rx="6" fill={selectedZone === 'shoes' ? '#C85A32' : '#0D252A'} />
            <rect x="124" y="242" width="32" height="14" rx="6" fill={selectedZone === 'shoes' ? '#C85A32' : '#0D252A'} />

            {/* Interactive Hotspots */}
            {[
              { id: 'head', cx: 158, cy: 38, n: '1' },
              { id: 'uniform', cx: 120, cy: 145, n: '2' },
              { id: 'hands', cx: 192, cy: 166, n: '3' },
              { id: 'shoes', cx: 162, cy: 249, n: '4' },
            ].map((pt) => (
              <g key={pt.id} style={{ cursor: 'pointer' }} onClick={() => setSelectedZone(pt.id)}>
                <circle
                  cx={pt.cx}
                  cy={pt.cy}
                  r="12"
                  fill={selectedZone === pt.id ? '#C85A32' : '#FFFFFF'}
                  stroke="#014855"
                  strokeWidth="2"
                />
                <text
                  x={pt.cx}
                  y={pt.cy + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill={selectedZone === pt.id ? '#FFFFFF' : '#014855'}
                >
                  {pt.n}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="anatomy-list">
          {Object.entries(zones).map(([key, z]) => (
            <button
              key={key}
              type="button"
              className={`anatomy-item ${selectedZone === key ? 'active' : ''}`}
              onClick={() => setSelectedZone(key)}
            >
              <strong>{t(z.labelTh, z.labelEn)}</strong>
              <span>{t(z.ruleTh, z.ruleEn)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 1.3: Illness Triage & 48-Hour Exclusion Infographic
   ===================================================================== */
export function IllnessTriageInfographic() {
  const { t } = useLang();
  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INFOGRAPHIC 1.3</span>
          <h3>{t('เกณฑ์คัดกรองสุขภาพก่อนเข้ากะ (Triage Protocol)', 'Pre-Shift Health Screening Triage')}</h3>
        </div>
      </div>

      <div className="triage-grid">
        <div className="triage-card danger">
          <div className="triage-top">
            <XCircle size={20} />
            <strong>{t('ห้ามเข้าครัวทันที (EXCLUDE 48 ชม.)', 'IMMEDIATE EXCLUSION (48 HRS)')}</strong>
          </div>
          <ul>
            <li>{t('ท้องเสีย หรือ อาเจียน', 'Diarrhea or vomiting')}</li>
            <li>{t('ตัวเหลือง ตาเหลือง (ดีซ่าน / ตับอักเสบเอ)', 'Jaundice (yellowing eyes/skin)')}</li>
            <li>{t('ไข้สูงร่วมกับเจ็บคอ หรือแผลมีหนองติดเชื้อ', 'Fever with sore throat or pus-draining wounds')}</li>
          </ul>
          <div className="triage-foot">
            <Clock size={14} />
            <span>{t('กลับเข้างานได้หลังหายสนิท ≥ 48 ชั่วโมง', 'Return only after ≥ 48 symptom-free hours')}</span>
          </div>
        </div>

        <div className="triage-card warn">
          <div className="triage-top">
            <AlertTriangle size={20} />
            <strong>{t('ป้องกันพิเศษ 2 ชั้น (COVER & GLOVE)', 'DOUBLE-BARRIER PROTECTION')}</strong>
          </div>
          <ul>
            <li>{t('แผลมีดบาดเล็กน้อยที่ไม่ติดเชื้อที่มือ/นิ้ว', 'Minor non-infected cuts on hands/fingers')}</li>
            <li>{t('ขั้นที่ 1: ล้างสะอาด + ปิดพลาสเตอร์กันน้ำสีน้ำเงิน', 'Step 1: Clean + apply blue waterproof plaster')}</li>
            <li>{t('ขั้นที่ 2: สวมถุงมือยางใช้แล้วทิ้งทับตลอดเวลา', 'Step 2: Seal completely inside a disposable glove')}</li>
          </ul>
          <div className="triage-foot">
            <ShieldAlert size={14} />
            <span>{t('สีน้ำเงินสังเกตเห็นได้ทันทีหากหลุดลงอาหาร', 'High-visibility blue is instantly spotted if dropped')}</span>
          </div>
        </div>

        <div className="triage-card ok">
          <div className="triage-top">
            <CheckCircle2 size={20} />
            <strong>{t('พร้อมปฏิบัติงาน (FIT FOR DUTY)', 'FIT FOR FOOD DUTY')}</strong>
          </div>
          <ul>
            <li>{t('ไม่มีอาการระบบทางเดินอาหารหรือไข้', 'Free of GI symptoms, fever, or infections')}</li>
            <li>{t('ผ่านการตรวจเช็กเล็บ หมวก ผ้ากันเปื้อน', 'Passed uniform, hairnet & short-nail check')}</li>
            <li>{t('มีใบรับรองตรวจสุขภาพประจำปีครบถ้วน', 'Annual health certificate valid on file')}</li>
          </ul>
          <div className="triage-foot">
            <ShieldCheck size={14} />
            <span>{t('ล้างมือ 20 วินาทีก่อนเริ่มงานทันที', 'Perform 20-second soap wash before line entry')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 1.4: Interactive Shift Hygiene Case Drill
   ===================================================================== */
export function HygieneScenarioDrill() {
  const { t } = useLang();
  const [picked, setPicked] = useState({});

  const cases = [
    {
      id: 'c1',
      promptTh: 'พนักงานเสิร์ฟเพิ่งรับธนบัตรจากลูกค้าโต๊ะ 4 แล้วรีบเดินไปหยิบใบสะระแหน่ตกแต่งแก้วเครื่องดื่มต่อทันที',
      promptEn: 'A server collects cash from Table 4 and immediately pinches fresh mint garnish onto a drink.',
      isSafe: false,
      explainTh: 'อันตราย! ธนบัตรมีเชื้อแบคทีเรียสะสมสูง ต้องล้างมือด้วยสบู่ 20 วินาทีก่อนสัมผัสอาหารหรือใช้คีมคีบที่สะอาด',
      explainEn: 'Unsafe! Cash carries high bacterial loads. Must wash hands with soap for 20s and use clean garnish tongs.',
    },
    {
      id: 'c2',
      promptTh: 'เชฟตักน้ำซุปใส่ช้อนชิมแยกต่างหาก ชิมรสเสร็จแล้ววางช้อนลงถาดรอล้างทันทีโดยไม่จุ่มกลับหม้อ',
      promptEn: 'A chef ladles soup onto a separate tasting spoon, tastes it once, and drops the spoon straight into dishwash.',
      isSafe: true,
      explainTh: 'ถูกต้อง! การใช้ช้อนชิมแบบครั้งเดียวแล้วล้างช่วยป้องกันเชื้อจากน้ำลายปนเปื้อนลงในหม้ออาหารทั้งหม้อ',
      explainEn: 'Safe! Single-use tasting prevents oral bacteria from contaminating the entire batch of soup.',
    },
  ];

  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INTERACTIVE DRILL 1.4</span>
          <h3>{t('ฝึกตัดสินใจหน้างาน: ปลอดภัย หรือ เสี่ยงปนเปื้อน?', 'Shift Decision Drill: Safe Practice or Violation?')}</h3>
        </div>
      </div>

      <div className="grid-2">
        {cases.map((c) => {
          const choice = picked[c.id];
          const answered = choice !== undefined;
          const right = answered && choice === c.isSafe;
          return (
            <div className="drill-card" key={c.id}>
              <p style={{ margin: '0 0 0.85rem', fontWeight: 600, color: 'var(--ink)' }}>
                {t(c.promptTh, c.promptEn)}
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: answered ? '0.75rem' : 0 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${choice === true ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setPicked((p) => ({ ...p, [c.id]: true }))}
                >
                  {t('ปฏิบัติถูกต้อง (Safe)', 'Safe Practice')}
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${choice === false ? 'btn-accent' : 'btn-secondary'}`}
                  onClick={() => setPicked((p) => ({ ...p, [c.id]: false }))}
                >
                  {t('เสี่ยงปนเปื้อน (Violation)', 'Hygiene Violation')}
                </button>
              </div>
              {answered && (
                <div className={`alert ${right ? 'alert-success' : 'alert-warn'}`} style={{ marginBottom: 0 }}>
                  {right ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                  <span style={{ fontSize: '0.84rem' }}>{t(c.explainTh, c.explainEn)}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 2.1: 4 Food Safety Hazards Architectural Matrix
   ===================================================================== */
export function HazardsMatrixInfographic() {
  const { t } = useLang();
  const hazards = [
    {
      code: '01',
      color: '#01687B',
      th: 'อันตรายทางชีวภาพ',
      en: 'Biological Hazards',
      examplesTh: 'Salmonella, E. coli, Listeria, Norovirus, พยาธิ',
      examplesEn: 'Salmonella, E. coli, Listeria, Norovirus, Parasites',
      controlTh: 'ควบคุมอุณหภูมิ (≤4°C / ≥74°C) + ล้างมือ + แยกของดิบ-สุก',
      controlEn: 'Time-temp control (≤4°C / ≥74°C) + handwashing + raw/RTE split',
    },
    {
      code: '02',
      color: '#C85A32',
      th: 'อันตรายทางเคมี',
      en: 'Chemical Hazards',
      examplesTh: 'น้ำยาล้างจาน คลอรีนเข้มข้นเกิน สเปรย์แมลง ยาฆ่าแมลงในผัก',
      examplesEn: 'Detergents, overdosed sanitizer, pest sprays, produce pesticides',
      controlTh: 'เก็บตู้แยกเฉพาะมีฉลาก + ใช้ภาชนะ Food Grade + วัด ppm',
      controlEn: 'Locked labeled storage + food-grade containers + ppm test strips',
    },
    {
      code: '03',
      color: '#014855',
      th: 'อันตรายทางกายภาพ',
      en: 'Physical Hazards',
      examplesTh: 'เศษแก้วแตก เส้นฝอยขัดหม้อโลหะ พลาสติก ก้างปลา เส้นผม',
      examplesEn: 'Glass chips, steel wool strands, plastic bits, bones, hair',
      controlTh: 'สวมหมวกคลุมผม + ห้ามใช้แก้วตักน้ำแข็ง + ใช้แปรงไนลอน',
      controlEn: 'Hairnets + handled ice scoops + replace frayed scouring pads',
    },
    {
      code: '04',
      color: '#B54708',
      th: 'สารก่อภูมิแพ้ (Allergens)',
      en: 'Allergen Cross-Contact',
      examplesTh: 'ถั่วลิสง กุ้ง/ปู/หอย ปลา ไข่ นม กลูเตน ถั่วเหลือง งา',
      examplesEn: 'Peanuts, shellfish, fish, eggs, milk, wheat/gluten, soy, sesame',
      controlTh: 'ความร้อนทำลายไม่ได้! ต้องแยกกระทะ เขียง มีด และน้ำมันใหม่',
      controlEn: 'Heat cannot destroy allergens! Use dedicated clean pans, boards & oil',
    },
  ];

  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INFOGRAPHIC 2.1</span>
          <h3>{t('แผนผังอันตรายในอาหาร 4 ประเภทหลัก และวิธีควบคุม', 'The 4 Food Safety Hazards & Kitchen Control Levers')}</h3>
        </div>
      </div>

      <div className="grid-2">
        {hazards.map((h) => (
          <div className="hazard-card" key={h.code} style={{ borderTopColor: h.color }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
              <strong style={{ fontSize: '1rem', color: 'var(--ink)' }}>{t(h.th, h.en)}</strong>
              <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 700, color: h.color }}>
                HAZARD {h.code}
              </span>
            </div>
            <div style={{ fontSize: '0.84rem', color: 'var(--soft)', marginBottom: '0.5rem' }}>
              <strong>{t('ตัวอย่าง:', 'Examples:')}</strong> {t(h.examplesTh, h.examplesEn)}
            </div>
            <div className="hazard-control">
              <ShieldCheck size={15} color={h.color} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{t(h.controlTh, h.controlEn)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 2.2: Interactive 6-Color Chopping Board Infographic
   ===================================================================== */
export function CuttingBoardsInfographic() {
  const { t } = useLang();
  const boards = [
    {
      id: 'red',
      hex: '#C53030',
      textHex: '#FFFFFF',
      th: 'สีแดง — เนื้อสัตว์ดิบ',
      en: 'RED — Raw Red Meat',
      itemsTh: 'เนื้อวัว เนื้อหมู เนื้อแกะดิบ',
      itemsEn: 'Raw beef, raw pork, raw lamb',
      ruleTh: 'แยกโซนเตรียมเฉพาะ ล้างฆ่าเชื้อเขียงและมีดด้ามแดงทันทีหลังใช้ ห้ามนำมาหั่นผักสลัดเด็ดขาด',
      ruleEn: 'Keep in raw-prep zone. Wash and sanitize red-handled knives & board immediately; never use for salads.',
    },
    {
      id: 'yellow',
      hex: '#D69E2E',
      textHex: '#0D252A',
      th: 'สีเหลือง — สัตว์ปีกดิบ',
      en: 'YELLOW — Raw Poultry',
      itemsTh: 'ไก่ดิบ เป็ดดิบ เครื่องในไก่',
      itemsEn: 'Raw chicken, raw duck, poultry offal',
      ruleTh: 'ความเสี่ยงเชื้อ Salmonella สูงสุด! ห้ามล้างไก่ดิบให้น้ำกระเซ็นทั่วซิงก์ และล้างฆ่าเชื้อพื้นผิวทุกครั้ง',
      ruleEn: 'Highest Salmonella risk! Prevent splash contamination and sanitize all surrounding surfaces immediately.',
    },
    {
      id: 'blue',
      hex: '#2B6CB0',
      textHex: '#FFFFFF',
      th: 'สีฟ้า — อาหารทะเลดิบ',
      en: 'BLUE — Raw Seafood',
      itemsTh: 'ปลาดิบ กุ้ง หอย ปลาหมึก',
      itemsEn: 'Raw fish, shrimp, shellfish, squid',
      ruleTh: 'ป้องกันทั้งเชื้อโรคทางทะเลและการปนเปื้อนสารก่อภูมิแพ้กลุ่มกุ้ง-หอยไปยังเมนูอื่น',
      ruleEn: 'Prevents both marine pathogen spread and severe crustacean/shellfish allergen cross-contact.',
    },
    {
      id: 'green',
      hex: '#2F855A',
      textHex: '#FFFFFF',
      th: 'สีเขียว — ผักและผลไม้สด',
      en: 'GREEN — Fresh Produce',
      itemsTh: 'ผักสลัด สมุนไพร ผลไม้พร้อมทาน',
      itemsEn: 'Salad greens, fresh herbs, cut fruits',
      ruleTh: 'ล้างผักผลไม้ด้วยน้ำสะอาดก่อนหั่นเสมอ และเก็บเขียงสีเขียวแยกจากเขียงของดิบทั้งหมด',
      ruleEn: 'Wash produce thoroughly before slicing and store green boards completely separate from raw meat boards.',
    },
    {
      id: 'brown',
      hex: '#8B5A2B',
      textHex: '#FFFFFF',
      th: 'สีน้ำตาล — อาหารปรุงสุก',
      en: 'BROWN — Cooked Meats',
      itemsTh: 'หมูกรอบ ไก่อบ สเต๊กสุก เป็ดย่าง',
      itemsEn: 'Roast chicken, grilled steaks, cooked meats',
      ruleTh: 'ใช้เฉพาะเนื้อสัตว์ที่ผ่านความร้อนปรุงสุกถึงอุณหภูมิแกนกลางปลอดภัยแล้วเท่านั้น',
      ruleEn: 'Strictly for meats already cooked to safe internal core temperatures—never touch raw protein.',
    },
    {
      id: 'white',
      hex: '#F8FAFC',
      textHex: '#0D252A',
      th: 'สีขาว — เบเกอรี่และผลิตภัณฑ์นม',
      en: 'WHITE — Bakery & Dairy',
      itemsTh: 'ขนมปัง ชีส เนย แซนด์วิช เบเกอรี่',
      itemsEn: 'Bread, cheese, butter, pastries, sandwiches',
      ruleTh: 'เหมาะสำหรับโซนคาเฟ่และอาหารเช้า ระวังสารก่อภูมิแพ้กลูเตนและนมวัวเมื่อมีออร์เดอร์ลูกค้าแพ้อาหาร',
      ruleEn: 'Ideal for cafe and breakfast lines. Watch for gluten and dairy cross-contact on allergen orders.',
    },
  ];

  const [active, setActive] = useState(boards[0]);

  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INTERACTIVE INFOGRAPHIC 2.2</span>
          <h3>{t('ระบบเขียงแยก 6 สีมาตรฐานครัวมืออาชีพ (คลิกเลือกสีเพื่อดูรายละเอียด)', 'Interactive 6-Color Kitchen Board Standard (Select Any Board)')}</h3>
        </div>
      </div>

      <div className="board-grid">
        {boards.map((b) => (
          <button
            key={b.id}
            type="button"
            className={`board-tile ${active.id === b.id ? 'active' : ''}`}
            onClick={() => setActive(b)}
          >
            <svg viewBox="0 0 110 64" width="100%" height="54" aria-hidden="true">
              <rect
                x="4"
                y="6"
                width="102"
                height="52"
                rx="7"
                fill={b.hex}
                stroke={b.id === 'white' ? '#94A3B8' : 'rgba(13,37,42,0.18)'}
                strokeWidth="2"
              />
              <rect x="82" y="24" width="14" height="16" rx="7" fill="#FFFFFF" opacity="0.85" />
            </svg>
            <span>{t(b.th, b.en)}</span>
          </button>
        ))}
      </div>

      <div className="board-detail" style={{ borderLeftColor: active.hex === '#F8FAFC' ? '#01687B' : active.hex }}>
        <strong style={{ fontSize: '1.02rem', color: 'var(--ink)' }}>{t(active.th, active.en)}</strong>
        <div style={{ fontSize: '0.88rem', color: 'var(--teal-dark)', marginTop: 4 }}>
          <strong>{t('วัตถุดิบที่กำหนด:', 'Assigned Foods:')}</strong> {t(active.itemsTh, active.itemsEn)}
        </div>
        <p style={{ margin: '0.35rem 0 0', fontSize: '0.88rem', color: 'var(--text)' }}>
          {t(active.ruleTh, active.ruleEn)}
        </p>
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 2.3: Top 9 Allergens & Hygienic Table Service Diagram
   ===================================================================== */
export function AllergenServiceInfographic() {
  const { t } = useLang();
  const allergens = [
    { th: 'ถั่วลิสง', en: 'Peanuts' },
    { th: 'ถั่วเปลือกแข็ง', en: 'Tree Nuts' },
    { th: 'กุ้ง / ปู / หอย', en: 'Shellfish' },
    { th: 'ปลา', en: 'Fish' },
    { th: 'ไข่', en: 'Eggs' },
    { th: 'นมวัว', en: 'Milk / Dairy' },
    { th: 'แป้งสาลี (กลูเตน)', en: 'Wheat / Gluten' },
    { th: 'ถั่วเหลือง', en: 'Soy' },
    { th: 'งา', en: 'Sesame' },
  ];

  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INFOGRAPHIC 2.3</span>
          <h3>{t('สารก่อภูมิแพ้ 9 ชนิดหลัก & มาตรฐานการเสิร์ฟอย่างปลอดภัย', 'Top 9 Allergens & Safe Table-Service Anatomy')}</h3>
        </div>
      </div>

      <div className="grid-2">
        <div className="sub-panel">
          <strong style={{ color: 'var(--terracotta)', fontSize: '0.9rem' }}>
            {t('9 สารก่อภูมิแพ้ที่ต้องระวังสูงสุด (ความร้อนทำลายไม่ได้)', 'Top 9 Food Allergens (Heat Does Not Destroy)')}
          </strong>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.75rem' }}>
            {allergens.map((a, idx) => (
              <span key={a.en} className="allergen-chip">
                <span className="mono">{idx + 1}</span>
                {t(a.th, a.en)}
              </span>
            ))}
          </div>
          <p className="field-hint" style={{ marginTop: '0.8rem', marginBottom: 0 }}>
            {t(
              'หากลูกค้าแจ้งแพ้อาหาร: จดลงออร์เดอร์ → แจ้งเชฟ → ปรุงด้วยอุปกรณ์สะอาดใหม่ทั้งหมด → เสิร์ฟแยกจานตรงถึงลูกค้า',
              'Workflow: Flag order ticket → Alert chef → Prepare with fresh sanitized tools & oil → Deliver plate separately.'
            )}
          </p>
        </div>

        <div className="sub-panel">
          <strong style={{ color: 'var(--teal-dark)', fontSize: '0.9rem' }}>
            {t('จุดจับที่ถูกต้องสำหรับพนักงานเสิร์ฟและบาร์น้ำ', 'Hygienic Grip Zones for Servers & Baristas')}
          </strong>
          <div className="grip-row">
            <div className="grip-item">
              <svg viewBox="0 0 80 64" width="70" height="56" aria-hidden="true">
                <ellipse cx="40" cy="36" rx="34" ry="18" fill="#FFFFFF" stroke="#01687B" strokeWidth="2.5" />
                <ellipse cx="40" cy="36" rx="20" ry="10" fill="#FEF3F2" stroke="#B42318" strokeDasharray="3 2" strokeWidth="1.5" />
                <circle cx="10" cy="36" r="5" fill="#0D6E4E" />
                <circle cx="70" cy="36" r="5" fill="#0D6E4E" />
              </svg>
              <strong>{t('จานอาหาร', 'Plates')}</strong>
              <span>{t('จับเฉพาะขอบนอก (สีเขียว)', 'Hold outer rim only')}</span>
            </div>
            <div className="grip-item">
              <svg viewBox="0 0 80 64" width="70" height="56" aria-hidden="true">
                <path d="M24 10 L56 10 L51 48 L29 48 Z" fill="#FFFFFF" stroke="#01687B" strokeWidth="2.2" />
                <rect x="24" y="10" width="32" height="10" fill="#FEF3F2" stroke="#B42318" strokeDasharray="2 2" />
                <rect x="29" y="38" width="22" height="10" fill="#ECFDF3" stroke="#0D6E4E" strokeWidth="1.5" />
              </svg>
              <strong>{t('แก้วเครื่องดื่ม', 'Glassware')}</strong>
              <span>{t('จับฐานหรือก้าน ห้ามจับปากแก้ว', 'Hold base/stem, never rim')}</span>
            </div>
            <div className="grip-item">
              <svg viewBox="0 0 80 64" width="70" height="56" aria-hidden="true">
                {/* Safe-grip ergonomic handle welded to back of scoop */}
                <path
                  d="M47 26.5 H67.5 A5.5 5.5 0 0 1 67.5 37.5 H47 Z"
                  fill="#ECFDF3"
                  stroke="#0D6E4E"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <line x1="52.5" y1="27.5" x2="52.5" y2="36.5" stroke="#0D6E4E" strokeWidth="1.4" />
                <circle cx="67" cy="32" r="2.2" fill="#0D6E4E" />

                {/* Main commercial ice scoop bowl */}
                <path
                  d="M24 18 H43 A5 5 0 0 1 48 23 V41 A5 5 0 0 1 43 46 H12 Q9.5 46 10.5 42.5 Q14 28 24 18 Z"
                  fill="#FFFFFF"
                  stroke="#01687B"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />

                {/* Hollow open mouth cavity on left */}
                <path
                  d="M24 18 Q28.5 32 12 46 Q9.5 46 10.5 42.5 Q14 28 24 18 Z"
                  fill="#EDF5F7"
                  stroke="#01687B"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />

                {/* Do-not-touch food-contact zone on scoop bowl */}
                <path
                  d="M28 22 H42 A2 2 0 0 1 44 24 V40 A2 2 0 0 1 42 42 H21.5 Q27.5 33 28 22 Z"
                  fill="#FEF3F2"
                  stroke="#B42318"
                  strokeDasharray="3 2"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
              </svg>
              <strong>{t('ที่ตักน้ำแข็ง', 'Ice Scoop')}</strong>
              <span>{t('ใช้ด้ามจับ เก็บนอกถังเสมอ', 'Handled scoop outside bin')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 2.4: Incident Response Flowchart
   ===================================================================== */
export function ContaminationScenarioInfographic() {
  const { t } = useLang();
  const steps = [
    { n: '01', th: 'หยุดเสิร์ฟทันที', en: 'Halt Service', dTh: 'สั่งหยุดตักน้ำแข็งหรือหยุดไลน์ทันทีเมื่อแก้วแตกใกล้โซนอาหาร', dEn: 'Immediately stop ice scooping or prep if glass breaks nearby' },
    { n: '02', th: 'ทิ้งน้ำแข็ง 100%', en: 'Burn 100% Ice', dTh: 'ห้ามหยิบแค่เศษใหญ่! เศษแก้วใสในน้ำแข็งมองไม่เห็นด้วยตาเปล่า', dEn: 'Never pick out pieces—transparent shards hide inside ice' },
    { n: '03', th: 'ล้างตรวจและฆ่าเชื้อ', en: 'Flush & Sanitize', dTh: 'ละลายน้ำแข็งด้วยน้ำอุ่น ตรวจเช็กถังละเอียด แล้วล้างฆ่าเชื้อก่อนเติมใหม่', dEn: 'Flush with warm water, inspect every corner, sanitize before refill' },
    { n: '04', th: 'บันทึกเหตุการณ์', en: 'Log Incident', dTh: 'แจ้งผู้จัดการและเปลี่ยนไปใช้ภาชนะไม่แตก (Polycarbonate) ใกล้ถังน้ำแข็ง', dEn: 'Report to manager and keep fragile glass away from ice stations' },
  ];

  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">EMERGENCY FLOWCHART 2.4</span>
          <h3>{t('ขั้นตอนรับมือเหตุฉุกเฉิน: แก้วแตกใกล้ถังน้ำแข็ง', 'Emergency SOP: Broken Glass Near Ice Bin')}</h3>
        </div>
      </div>
      <div className="flow-4">
        {steps.map((s) => (
          <div className="flow-step-card" key={s.n}>
            <span className="step-num">{s.n}</span>
            <strong>{t(s.th, s.en)}</strong>
            <p>{t(s.dTh, s.dEn)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
