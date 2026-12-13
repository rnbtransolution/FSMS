import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Flame, ShieldCheck, Snowflake, Thermometer } from 'lucide-react';
import { useLang } from '../context/LangContext.jsx';

/* =====================================================================
   MODULE 3.1: Interactive Food Safety Thermometer & Danger Zone Gauge
   ===================================================================== */
export function ThermometerInfographic() {
  const { t } = useLang();
  const zones = [
    {
      id: 'sanitize',
      temp: '≥ 77°C',
      color: '#014855',
      titleTh: 'น้ำร้อนฆ่าเชื้อภาชนะ (30 วินาที)',
      titleEn: 'Hot-Water Dish Sanitizing (30 sec)',
      descTh: 'อุณหภูมิน้ำในอ่างฆ่าเชื้อหรือเครื่องล้างจานรอบล้างสุดท้าย เพื่อลดเชื้อก่อโรคบนจานชาม',
      descEn: 'Final rinse or 3rd-sink immersion temperature required for thermal dishware sanitization.',
    },
    {
      id: 'poultry',
      temp: '≥ 74°C',
      color: '#01687B',
      titleTh: 'สัตว์ปีก (ไก่/เป็ด) และการอุ่นอาหารซ้ำ',
      titleEn: 'Poultry & Reheating Core Temp',
      descTh: 'วัดแกนกลางส่วนที่หนาที่สุดต้องถึง ≥ 74°C นานอย่างน้อย 15 วินาที เพื่อกำจัดเชื้อ Salmonella',
      descEn: 'Probe the thickest portion to confirm ≥ 74°C for at least 15 seconds to eliminate Salmonella.',
    },
    {
      id: 'minced',
      temp: '≥ 71°C',
      color: '#2C7A7B',
      titleTh: 'เนื้อบด หมูสับ เบอร์เกอร์ ไส้กรอก',
      titleEn: 'Ground / Minced Meat & Burgers',
      descTh: 'การบดเนื้อทำให้เชื้อที่ผิวกระจายเข้าสู่แกนกลาง จึงต้องสุกสูงกว่าเนื้อชิ้น',
      descEn: 'Grinding mixes surface bacteria into the center, requiring a higher internal temperature than whole cuts.',
    },
    {
      id: 'whole',
      temp: '≥ 63°C',
      color: '#4E8D99',
      titleTh: 'เนื้อชิ้นใหญ่ (หมู/วัว) และปลา',
      titleEn: 'Whole Meat Cuts & Seafood',
      descTh: 'ปรุงสุกแกนกลางอย่างน้อย 63°C (ถืออุณหภูมิ 15 วินาที) สำหรับเนื้อชิ้นและเนื้อปลา',
      descEn: 'Minimum safe internal cooking temperature for whole cuts of pork, beef, and fish.',
    },
    {
      id: 'hot-hold',
      temp: '≥ 60°C',
      color: '#B54708',
      titleTh: 'เกณฑ์พักอาหารร้อนรอเสิร์ฟ (Hot Holding)',
      titleEn: 'Hot Holding Threshold',
      descTh: 'อาหารบุฟเฟต์ ซุป หรือกับข้าวอุ่นร้อนต้องรักษาอุณหภูมิไม่ต่ำกว่า 60°C ตลอดเวลา',
      descEn: 'Keep hot buffet trays, soups, and sauces at or above 60°C to halt bacterial multiplication.',
    },
    {
      id: 'danger',
      temp: '5°C – 60°C',
      color: '#C85A32',
      isDanger: true,
      titleTh: 'ช่วงอุณหภูมิอันตราย (TEMPERATURE DANGER ZONE)',
      titleEn: 'TEMPERATURE DANGER ZONE (5°C – 60°C)',
      descTh: 'เชื้อแบคทีเรียแบ่งตัวเป็น 2 เท่าทุก 20 นาที! ห้ามปล่อยอาหารเสี่ยงสูงอยู่ในช่วงนี้เกิน 2 ชม. (เกิน 4 ชม. ต้องทิ้งทันที)',
      descEn: 'Pathogens double every 20 minutes! Never hold high-risk foods here > 2 hrs (> 4 hrs cumulative = DISCARD).',
    },
    {
      id: 'chiller',
      temp: '0°C – 4°C',
      color: '#0D6E4E',
      titleTh: 'ตู้แช่เย็นมาตรฐาน (Chiller)',
      titleEn: 'Commercial Chiller Safe Zone',
      descTh: 'ชะลอการเติบโตของแบคทีเรียได้สูงสุด ตรวจสอบและจดบันทึกอุณหภูมิอย่างน้อยวันละ 2 ครั้ง',
      descEn: 'Slows pathogen growth dramatically. Verify and log chiller temperatures at least twice per day.',
    },
    {
      id: 'freezer',
      temp: '≤ -18°C',
      color: '#1E3A5F',
      titleTh: 'ตู้แช่แข็งมาตรฐาน (Freezer)',
      titleEn: 'Deep Freezer Storage',
      descTh: 'หยุดการแบ่งตัวของจุลินทรีย์ (แต่ไม่ฆ่าเชื้อ! เมื่อละลายน้ำแข็งเชื้อจะกลับมาเติบโตได้อีก)',
      descEn: 'Halts microbial growth (does not kill bacteria—organisms reactivate once food is thawed).',
    },
  ];

  const [selected, setSelected] = useState(zones[5]); // default focus on Danger Zone

  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INTERACTIVE INFOGRAPHIC 3.1</span>
          <h3>{t('เทอร์โมมิเตอร์ควบคุมอุณหภูมิอาหาร (คลิกแต่ละช่วงเพื่อดูมาตรฐาน)', 'Interactive Food Safety Thermometer (Click Any Band)')}</h3>
        </div>
      </div>

      <div className="thermo-layout">
        <div className="thermo-stack" role="list">
          {zones.map((z) => (
            <button
              key={z.id}
              type="button"
              className={`thermo-band ${selected.id === z.id ? 'active' : ''} ${z.isDanger ? 'danger-band' : ''}`}
              style={{ borderLeftColor: z.color }}
              onClick={() => setSelected(z)}
            >
              <span className="mono thermo-temp" style={{ background: z.color }}>
                {z.temp}
              </span>
              <span className="thermo-label">{t(z.titleTh, z.titleEn)}</span>
            </button>
          ))}
        </div>

        <div className="thermo-detail" style={{ borderTopColor: selected.color }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
            {selected.isDanger ? (
              <AlertTriangle size={22} color="#C85A32" />
            ) : selected.id === 'chiller' || selected.id === 'freezer' ? (
              <Snowflake size={22} color={selected.color} />
            ) : (
              <Flame size={22} color={selected.color} />
            )}
            <span className="mono" style={{ fontSize: '1.5rem', fontWeight: 700, color: selected.color }}>
              {selected.temp}
            </span>
          </div>
          <h4 style={{ fontSize: '1.1rem', color: 'var(--ink)', marginBottom: '0.5rem' }}>
            {t(selected.titleTh, selected.titleEn)}
          </h4>
          <p style={{ margin: '0 0 1rem', color: 'var(--text)', fontSize: '0.92rem' }}>
            {t(selected.descTh, selected.descEn)}
          </p>

          <div className="rule-24-box">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: 'var(--terracotta)', marginBottom: 4 }}>
              <Thermometer size={15} />
              <span>{t('กฎ 2 ชั่วโมง / 4 ชั่วโมง (Danger Zone)', '2-Hour / 4-Hour Rule')}</span>
            </div>
            <div className="rule-24-grid">
              <div>
                <strong>0 – 2 {t('ชม.', 'hrs')}</strong>
                <span>{t('ใช้ปรุง เสิร์ฟ หรือนำกลับเข้าตู้แช่ ≤ 4°C ได้', 'Cook, serve, or return to chiller ≤ 4°C')}</span>
              </div>
              <div>
                <strong>2 – 4 {t('ชม.', 'hrs')}</strong>
                <span>{t('ต้องรับประทานทันที ห้ามเก็บแช่เย็นซ้ำ', 'Consume immediately; do not re-chill')}</span>
              </div>
              <div className="rule-discard">
                <strong>&gt; 4 {t('ชม.', 'hrs')}</strong>
                <span>{t('ทิ้งทันที! สารพิษบางชนิดทนความร้อน', 'DISCARD! Heat-stable toxins remain')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 3.2: Interactive 4-Shelf Chiller Stacking Cutaway
   ===================================================================== */
export function ChillerStackingInfographic() {
  const { t } = useLang();
  const shelves = [
    {
      level: 'SHELF 1 (TOP)',
      badge: 'Ready-to-Eat',
      color: '#0D6E4E',
      th: 'ชั้นบนสุด: อาหารพร้อมรับประทาน / ผักสลัด / ขนมเค้ก',
      en: 'Top Shelf: Ready-to-Eat Dishes, Washed Salads & Desserts',
      whyTh: 'อาหารที่ไม่ต้องผ่านความร้อนอีกแล้ว ต้องอยู่สูงสุดเสมอเพื่อไม่ให้น้ำจากของดิบหยดใส่ ปิดฝาสนิทพร้อมป้ายวันที่',
      whyEn: 'Items served without further cooking sit highest so raw juices can never drip onto them. Keep sealed and dated.',
    },
    {
      level: 'SHELF 2',
      badge: 'Cook ≥ 63°C',
      color: '#01687B',
      th: 'ชั้นที่ 2: อาหารทะเลดิบ และเนื้อหมู/วัวชิ้นใหญ่',
      en: 'Shelf 2: Raw Seafood & Whole Cuts of Beef/Pork',
      whyTh: 'จัดเก็บแยกกล่องมีฝาปิดสนิท อยู่ต่ำกว่าอาหารพร้อมรับประทาน แต่สูงกว่าเนื้อบดและสัตว์ปีก',
      whyEn: 'Store in sealed containers below ready-to-eat items but above ground meats and poultry.',
    },
    {
      level: 'SHELF 3',
      badge: 'Cook ≥ 71°C',
      color: '#4E8D99',
      th: 'ชั้นที่ 3: เนื้อบด หมูสับ เบอร์เกอร์ ไส้กรอกดิบ',
      en: 'Shelf 3: Raw Ground / Minced Meats & Sausages',
      whyTh: 'เนื้อบดต้องการความร้อนปรุงสุกสูงกว่าเนื้อชิ้น (≥ 71°C) จึงต้องอยู่ต่ำกว่าเนื้อชิ้นและซีฟู้ด',
      whyEn: 'Requires ≥ 71°C cooking temperature, so it must sit below whole cuts and seafood.',
    },
    {
      level: 'SHELF 4 (BOTTOM)',
      badge: 'Cook ≥ 74°C',
      color: '#C85A32',
      th: 'ชั้นล่างสุด: สัตว์ปีกดิบ (เนื้อไก่ / เป็ดดิบ)',
      en: 'Bottom Shelf: Raw Poultry (Chicken / Duck)',
      whyTh: 'มีความเสี่ยงเชื้อ Salmonella สูงสุดและต้องปรุงสุก ≥ 74°C ต้องวางชั้นล่างสุดในถาดรองน้ำปิดมิดชิดเสมอ',
      whyEn: 'Highest pathogen risk (≥ 74°C required). Always store on the lowest shelf inside a leak-proof drip tray.',
    },
  ];
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INTERACTIVE INFOGRAPHIC 3.2</span>
          <h3>{t('ผังการจัดเรียงตู้แช่เย็น 0°C – 4°C จากบนลงล่าง (คลิกแต่ละชั้น)', '4-Tier Chiller Stacking Cutaway (0°C–4°C)')}</h3>
        </div>
      </div>

      <div className="fridge-grid">
        <div className="fridge-cabinet">
          <div className="fridge-top-bar">
            <Snowflake size={14} />
            <span className="mono">CHILLER 0°C – 4°C</span>
          </div>
          {shelves.map((s, idx) => (
            <button
              key={s.level}
              type="button"
              className={`fridge-shelf ${activeIdx === idx ? 'active' : ''}`}
              style={{ borderLeftColor: s.color }}
              onClick={() => setActiveIdx(idx)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <span className="mono" style={{ fontSize: '0.72rem', fontWeight: 700, color: s.color }}>
                  {s.level}
                </span>
                <span className="badge badge-teal">{s.badge}</span>
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--ink)', marginTop: 4 }}>
                {t(s.th, s.en)}
              </div>
            </button>
          ))}
        </div>

        <div className="sub-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <span className="badge badge-teal" style={{ marginBottom: '0.6rem' }}>
              {shelves[activeIdx].level} • {shelves[activeIdx].badge}
            </span>
            <h4 style={{ fontSize: '1.08rem', color: 'var(--teal-dark)', marginBottom: '0.5rem' }}>
              {t(shelves[activeIdx].th, shelves[activeIdx].en)}
            </h4>
            <p style={{ margin: 0, color: 'var(--text)', fontSize: '0.9rem' }}>
              {t(shelves[activeIdx].whyTh, shelves[activeIdx].whyEn)}
            </p>
          </div>

          <div className="fifo-box">
            <strong>{t('หลักห้องเก็บของแห้ง (Dry Store)', 'Dry Storage Rules')}</strong>
            <ul>
              <li><strong>FEFO:</strong> {t('หมดอายุก่อน ใช้ก่อน (First Expired, First Out)', 'First Expired, First Out')}</li>
              <li><strong>FIFO:</strong> {t('รับเข้าก่อน ใช้ก่อน (First In, First Out)', 'First In, First Out')}</li>
              <li><strong>≥ 15 cm:</strong> {t('ยกชั้นวางสูงจากพื้นอย่างน้อย 15 ซม. (6 นิ้ว)', 'Keep stock at least 15 cm (6 in) off floor')}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 3.3: Safe Thawing & 2-Stage Rapid Cooling Timeline
   ===================================================================== */
export function ThawingCoolingInfographic() {
  const { t } = useLang();
  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INFOGRAPHIC 3.3</span>
          <h3>{t('เส้นเวลาลดอุณหภูมิ 2 ขั้นตอน & วิธีละลายน้ำแข็งอย่างปลอดภัย', '2-Stage Rapid Cooling Curve & Safe Thawing Methods')}</h3>
        </div>
      </div>

      <div className="sub-panel" style={{ marginBottom: '1rem' }}>
        <strong style={{ color: 'var(--teal-dark)', fontSize: '0.92rem' }}>
          {t('กฎลดอุณหภูมิอาหารปรุงสุก 2 ขั้นตอน (รวมไม่เกิน 6 ชั่วโมง)', '2-Stage Rapid Cooling Protocol (Max 6 Hours Total)')}
        </strong>
        <svg viewBox="0 0 640 135" width="100%" style={{ marginTop: '0.6rem', display: 'block' }} role="img" aria-label="2-Stage Cooling Curve">
          <rect x="0" y="0" width="640" height="135" rx="6" fill="#F6FAFA" />
          {/* Danger Zone highlight */}
          <rect x="45" y="20" width="555" height="86" fill="#FEF3F2" opacity="0.6" />
          {/* Curve */}
          <polyline points="55,26 260,72 585,104" fill="none" stroke="#01687B" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          {/* Nodes */}
          <circle cx="55" cy="26" r="8" fill="#C85A32" />
          <text x="55" y="15" textAnchor="middle" fontSize="11" fontWeight="700" fill="#C85A32">60°C</text>
          <text x="55" y="124" textAnchor="middle" fontSize="10" fill="#5F7A80">0 hr</text>

          <circle cx="260" cy="72" r="8" fill="#01687B" />
          <text x="260" y="59" textAnchor="middle" fontSize="11" fontWeight="700" fill="#01687B">21°C</text>
          <text x="260" y="124" textAnchor="middle" fontSize="10" fontWeight="700" fill="#014855">≤ 2 hrs (Stage 1)</text>

          <circle cx="585" cy="104" r="8" fill="#0D6E4E" />
          <text x="585" y="90" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0D6E4E">≤ 4°C</text>
          <text x="585" y="124" textAnchor="middle" fontSize="10" fontWeight="700" fill="#0D6E4E">+ 4 hrs (Stage 2)</text>

          <text x="155" y="42" textAnchor="middle" fontSize="10" fill="#2A4348">Shallow pans ≤ 5cm / Ice Bath</text>
          <text x="422" y="80" textAnchor="middle" fontSize="10" fill="#2A4348">Move into Chiller 0°C–4°C</text>
        </svg>
      </div>

      <div className="grid-4">
        <div className="mini-card ok">
          <strong>{t('1. ในตู้แช่เย็น (ดีที่สุด)', '1. In Chiller (Best)')}</strong>
          <span>{t('0°C–4°C ในถาดรองน้ำ ชั้นล่างสุด', '0°C–4°C in drip tray on bottom shelf')}</span>
        </div>
        <div className="mini-card ok">
          <strong>{t('2. น้ำเย็นไหลผ่าน', '2. Cold Running Water')}</strong>
          <span>{t('น้ำ ≤ 21°C ในถุงปิดสนิท ไม่เกิน 2 ชม.', 'Running water ≤ 21°C sealed, max 2 hrs')}</span>
        </div>
        <div className="mini-card ok">
          <strong>{t('3. ไมโครเวฟ', '3. Microwave')}</strong>
          <span>{t('ละลายแล้วนำลงปรุงสุกทันที', 'Cook immediately right after defrost')}</span>
        </div>
        <div className="mini-card danger">
          <strong>{t('ห้าม: ตั้งอุณหภูมิห้อง', 'NEVER: Countertop')}</strong>
          <span>{t('ผิวนอกเน่าเสียเร็วใน Danger Zone', 'Exterior enters Danger Zone rapidly')}</span>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 3.4: Chiller Outage Decision Tree
   ===================================================================== */
export function TempScenarioInfographic() {
  const { t } = useLang();
  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">DECISION TREE 3.4</span>
          <h3>{t('แผนตัดสินใจเมื่อตู้แช่เย็นขัดข้อง (อุณหภูมิ > 4°C)', 'Chiller Breakdown Response Protocol (> 4°C)')}</h3>
        </div>
      </div>
      <div className="triage-grid">
        <div className="triage-card ok">
          <div className="triage-top">
            <CheckCircle2 size={18} />
            <strong>{t('เกิน 4°C น้อยกว่า 2 ชม.', '> 4°C Under 2 Hours')}</strong>
          </div>
          <p style={{ margin: 0, fontSize: '0.86rem' }}>
            {t('ปิดประตูตู้ไว้ ย้ายวัตถุดิบเสี่ยงสูงไปยังตู้แช่สำรองที่เย็น ≤ 4°C ทันทีและแจ้งช่าง', 'Keep door shut, relocate high-risk foods to backup chiller ≤ 4°C, and call service.')}
          </p>
        </div>
        <div className="triage-card warn">
          <div className="triage-top">
            <AlertTriangle size={18} />
            <strong>{t('เกิน 4°C ระหว่าง 2 – 4 ชม.', '> 4°C Between 2–4 Hours')}</strong>
          </div>
          <p style={{ margin: 0, fontSize: '0.86rem' }}>
            {t('ใช้ปรุงอาหารให้สุก ≥ 74°C ทันที หากไม่ใช้ในรอบบริการนั้นต้องทิ้ง ห้ามนำกลับไปแช่เก็บ', 'Cook immediately to ≥ 74°C for immediate service or discard—do not re-refrigerate.')}
          </p>
        </div>
        <div className="triage-card danger">
          <div className="triage-top">
            <AlertTriangle size={18} />
            <strong>{t('เกิน 4 ชม. หรือไฟดับกลางคืน', '> 4 Hours or Unknown Duration')}</strong>
          </div>
          <p style={{ margin: 0, fontSize: '0.86rem' }}>
            {t('คัดทิ้งเนื้อสัตว์ ซีฟู้ด นม ไข่ และอาหารปรุงสุกทั้งหมด บันทึกสูญเสียและทำความสะอาดตู้ก่อนใช้งานใหม่', 'Discard raw proteins, dairy, eggs, and cooked items. Log waste and sanitize unit before restart.')}
          </p>
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 4.1: Interactive 5-Stage / 3-Compartment Sink Infographic
   ===================================================================== */
export function SinkThreeCompartmentInfographic() {
  const { t } = useLang();
  const stages = [
    {
      n: '01',
      labelTh: 'กวาดและล้างเบื้องต้น',
      labelEn: 'Scrape & Pre-Rinse',
      spec: 'Pre-Wash',
      detailTh: 'กวาดเศษอาหารลงถังขยะและฉีดน้ำไล่คราบหยาบก่อนลงอ่างที่ 1 เพื่อให้น้ำยาล้างจานสะอาดนานขึ้น',
      detailEn: 'Scrape scraps into waste bin and pre-rinse heavy soil so wash water stays effective longer.',
    },
    {
      n: '02',
      labelTh: 'อ่างที่ 1: ล้างน้ำยา',
      labelEn: 'Sink 1: Wash',
      spec: 'Detergent ≥ 43°C',
      detailTh: 'ล้างด้วยน้ำอุ่นผสมน้ำยาล้างจานเกรดอาหาร ขัดคราบไขมันและเศษอาหารออกให้หมดจด',
      detailEn: 'Scrub in warm food-grade detergent solution to lift all grease and visible soil.',
    },
    {
      n: '03',
      labelTh: 'อ่างที่ 2: ล้างน้ำสะอาด',
      labelEn: 'Sink 2: Rinse',
      spec: 'Clean Water',
      detailTh: 'ล้างฟองและคราบน้ำยาล้างจานออกให้หมด เพราะฟองสบู่ที่ตกค้างจะทำให้คลอรีนในอ่างที่ 3 เสื่อมฤทธิ์',
      detailEn: 'Rinse all detergent completely—soap carryover neutralizes the sanitizer in Sink 3.',
    },
    {
      n: '04',
      labelTh: 'อ่างที่ 3: ฆ่าเชื้อ',
      labelEn: 'Sink 3: Sanitize',
      spec: '50–100 ppm / 77°C',
      detailTh: 'แช่น้ำยาคลอรีน 50–100 ppm นาน ≥ 1 นาที (หรือน้ำร้อน ≥ 77°C นาน 30 วินาที) ตรวจค่าด้วย Test Strip',
      detailEn: 'Immerse in 50–100 ppm chlorine for ≥ 60s (or ≥ 77°C water for 30s). Confirm with test strips.',
    },
    {
      n: '05',
      labelTh: 'คว่ำผึ่งลมให้แห้ง',
      labelEn: 'Air Dry',
      spec: 'NO TOWELS',
      detailTh: 'วางคว่ำบนตะแกรงสะอาดให้ลมโกรกจนแห้งสนิท ห้ามใช้ผ้าเช็ดจานเช็ดหลังฆ่าเชื้อเด็ดขาด!',
      detailEn: 'Invert on clean racks until completely air-dried. Never towel-dry sanitized dishware!',
    },
  ];

  const [active, setActive] = useState(3);

  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INTERACTIVE INFOGRAPHIC 4.1</span>
          <h3>{t('ระบบล้างและฆ่าเชื้อภาชนะ 3 อ่าง + ผึ่งลมแห้ง (คลิกแต่ละขั้นตอน)', 'Interactive 3-Compartment Sink & Air-Dry Flow')}</h3>
        </div>
      </div>

      <div className="sink-flow">
        {stages.map((s, idx) => (
          <button
            key={s.n}
            type="button"
            className={`sink-tank ${active === idx ? 'active' : ''}`}
            onClick={() => setActive(idx)}
          >
            <span className="step-num">{s.n}</span>
            <strong>{t(s.labelTh, s.labelEn)}</strong>
            <span className="mono sink-spec">{s.spec}</span>
          </button>
        ))}
      </div>

      <div className="board-detail" style={{ borderLeftColor: 'var(--teal)' }}>
        <strong style={{ color: 'var(--teal-dark)' }}>
          {stages[active].n}. {t(stages[active].labelTh, stages[active].labelEn)} ({stages[active].spec})
        </strong>
        <p style={{ margin: '0.35rem 0 0', fontSize: '0.9rem' }}>
          {t(stages[active].detailTh, stages[active].detailEn)}
        </p>
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 4.2: Chemical PPM Test-Strip Scale & Storage Blueprint
   ===================================================================== */
export function ChemicalPpmInfographic() {
  const { t } = useLang();
  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INFOGRAPHIC 4.2</span>
          <h3>{t('แถบวัดความเข้มข้นคลอรีน (Test Strip PPM) & โซนเก็บสารเคมี', 'Chlorine Sanitizer PPM Scale & Chemical Segregation')}</h3>
        </div>
      </div>

      <div className="ppm-scale">
        <div className="ppm-band low">
          <span className="mono">&lt; 50 ppm</span>
          <strong>{t('อ่อนเกินไป (Too Weak)', 'Too Weak')}</strong>
          <span>{t('ไม่สามารถฆ่าเชื้อโรคได้', 'Fails to kill pathogens')}</span>
        </div>
        <div className="ppm-band safe">
          <span className="mono">50 – 100 ppm</span>
          <strong>{t('ช่วงมาตรฐานปลอดภัย (TARGET)', 'SAFE TARGET RANGE')}</strong>
          <span>{t('ฆ่าเชื้อได้ผลและไม่ทิ้งสารพิษตกค้าง', 'Effective sanitization, food-safe')}</span>
        </div>
        <div className="ppm-band high">
          <span className="mono">&gt; 200 ppm</span>
          <strong>{t('เข้มข้นเกินไป (Toxic Risk)', 'Toxic Residue Risk')}</strong>
          <span>{t('อันตรายทางเคมี กัดกร่อนอุปกรณ์', 'Chemical hazard & corrosion')}</span>
        </div>
      </div>

      <div className="alert alert-warn" style={{ marginTop: '0.9rem', marginBottom: 0 }}>
        <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>
          {t(
            'กฎเหล็กสารเคมี: เก็บในตู้แยกเฉพาะต่ำกว่าระดับอาหาร ติดฉลากทุกขวด ห้ามแบ่งใส่ขวดน้ำดื่ม และห้ามผสมคลอรีนกับน้ำยาที่มีกรดเด็ดขาด',
            'Chemical Golden Rules: Store separately below/away from food, label every spray bottle, never decant into drink bottles, and never mix bleach with acid cleaners.'
          )}
        </span>
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 4.3: 3-Barrier Integrated Pest Management (IPM) Blueprint
   ===================================================================== */
export function IpmBarriersInfographic() {
  const { t } = useLang();
  const barriers = [
    {
      n: 'BARRIER 01',
      color: '#01687B',
      th: 'ปิดทางเข้า (Deny Entry)',
      en: 'Deny Entry',
      itemsTh: ['ติดซีลยางใต้ประตู (Door Sweep)', 'ติดมุ้งลวด / ม่านอากาศทางเข้า', 'ปิดฝาท่อระบายน้ำแบบกันแมลง'],
      itemsEn: ['Install rubber door sweeps', 'Maintain screens & air curtains', 'Keep insect-proof floor drain grates closed'],
    },
    {
      n: 'BARRIER 02',
      color: '#C85A32',
      th: 'ตัดที่หลบซ่อน (Deny Shelter)',
      en: 'Deny Shelter',
      itemsTh: ['ห้ามเก็บลังกระดาษลูกฟูกในครัว', 'ย้ายวัตถุดิบลงกล่องพลาสติกมีฝาปิด', 'ยกชั้นวางสูงจากพื้น ≥ 15 ซม.'],
      itemsEn: ['Remove cardboard delivery boxes immediately', 'Decant goods into sealed plastic containers', 'Keep shelving ≥ 15 cm off floor'],
    },
    {
      n: 'BARRIER 03',
      color: '#0D6E4E',
      th: 'ตัดอาหารและน้ำ (Deny Food & Water)',
      en: 'Deny Food & Water',
      itemsTh: ['ถังขยะฝาปิดแบบเท้าเหยียบ ทิ้งเมื่อเต็ม 3/4', 'ล้างถังขยะและบ่อดักไขมันทุกสิ้นวัน', 'เช็ดคราบน้ำมันและซ่อมก๊อกน้ำรั่วทันที'],
      itemsEn: ['Foot-pedal covered bins emptied at 3/4 full', 'Wash bins & clean grease traps daily', 'Clean oil spills & repair leaking pipes promptly'],
    },
  ];

  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INFOGRAPHIC 4.3</span>
          <h3>{t('ระบบปราการ 3 ชั้นป้องกันสัตว์พาหะ (IPM Fortress)', '3-Barrier Integrated Pest Management (IPM)')}</h3>
        </div>
      </div>

      <div className="triage-grid">
        {barriers.map((b) => (
          <div className="hazard-card" key={b.n} style={{ borderTopColor: b.color }}>
            <span className="mono" style={{ fontSize: '0.72rem', fontWeight: 700, color: b.color }}>{b.n}</span>
            <h4 style={{ fontSize: '1rem', color: 'var(--ink)', margin: '0.2rem 0 0.6rem' }}>{t(b.th, b.en)}</h4>
            <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.86rem', display: 'grid', gap: '0.35rem' }}>
              {(t('th', 'en') === 'th' ? b.itemsTh : b.itemsEn).map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 4.4: Interactive Closing Sanitation Checklist Drill
   ===================================================================== */
export function SanitationScenarioInfographic() {
  const { t } = useLang();
  const [checked, setChecked] = useState({});
  const items = [
    { id: 's1', th: 'อาหารทุกกล่องปิดฝาสนิท ติดสติ๊กเกอร์ชื่อและวันหมดอายุ และจัดเรียงตามผัง 4 ชั้น', en: 'All food sealed, labeled with prep/use-by dates, and stacked in 4-tier order' },
    { id: 's2', th: 'เขียง มีด โต๊ะสเตนเลส และเครื่องสไลซ์ผ่านการล้างน้ำยาและฆ่าเชื้อผึ่งลมแห้ง', en: 'Boards, knives, prep counters, and slicers washed, sanitized, and air-dried' },
    { id: 's3', th: 'สารเคมีทั้งหมดเก็บเข้าตู้แยกเฉพาะ ไม่มีขวดน้ำยาตกค้างบนโต๊ะเตรียมอาหาร', en: 'All chemicals returned to locked/dedicated storage off prep surfaces' },
    { id: 's4', th: 'ทิ้งขยะทั้งหมด ล้างถังขยะคว่ำแห้ง ล้างตะแกรงดักเศษอาหาร และตรวจซีลประตูหลังร้าน', en: 'Waste emptied, foot-pedal bins washed, drain baskets cleared, back door sealed' },
  ];

  const doneCount = Object.values(checked).filter(Boolean).length;

  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INTERACTIVE AUDIT 4.4</span>
          <h3>{t('เช็กลิสต์ตรวจสุขาภิบาลก่อนปิดครัว (ลองติ๊กตรวจครบทั้ง 4 จุด)', 'Interactive Closing Sanitation Verification')}</h3>
        </div>
        <span className={`badge ${doneCount === items.length ? 'badge-success' : 'badge-teal'}`}>
          {doneCount}/{items.length} {t('จุดผ่านแล้ว', 'Verified')}
        </span>
      </div>

      <div style={{ display: 'grid', gap: '0.5rem' }}>
        {items.map((item) => (
          <label key={item.id} className={`audit-check-row ${checked[item.id] ? 'done' : ''}`}>
            <input
              type="checkbox"
              checked={Boolean(checked[item.id])}
              onChange={(e) => setChecked((prev) => ({ ...prev, [item.id]: e.target.checked }))}
            />
            <span>{t(item.th, item.en)}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
