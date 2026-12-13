import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Tag, Trash2 } from 'lucide-react';
import { useLang } from '../context/LangContext.jsx';

// Thai has no word spaces, so the browser guesses where to wrap and can split a
// word. Every space in this copy is a phrase break: wrap only there.
function ph(text) {
  const parts = String(text).split(' ');
  return parts.map((w, i) => (
    <React.Fragment key={i}>
      <span style={{ display: 'inline-block' }}>{w}</span>
      {i < parts.length - 1 ? ' ' : null}
    </React.Fragment>
  ));
}

/* =====================================================================
   MODULE 5.1: Date label reader (MFG / BBE / EXP)
   ===================================================================== */
export function DateLabelInfographic() {
  const { t } = useLang();
  const marks = [
    {
      code: 'MFG',
      th: 'วันผลิต',
      en: 'Manufacture date',
      means: t('บอกแค่ว่าผลิตเมื่อไร ไม่ได้บอกว่าใช้ได้ถึงวันไหน', 'Only says when it was made, not how long it lasts.'),
      action: t('ใช้ประกอบเท่านั้น ต้องหาวันหมดอายุหรือวันควรบริโภคก่อนด้วย', 'Reference only. Look for the use-by or best-before date too.'),
      tone: 'ok',
    },
    {
      code: 'BBE',
      th: 'ควรบริโภคก่อน',
      en: 'Best before',
      means: t('เรื่องคุณภาพ รสชาติ กลิ่น และความกรอบดีที่สุดถึงวันนี้', 'Quality: taste, smell and texture are best until this date.'),
      action: t('เลยวันแล้ว ร้านไม่นำไปเสิร์ฟลูกค้า แยกออกและแจ้งหัวหน้า', 'Past the date, the restaurant does not serve it. Pull it and tell the supervisor.'),
      tone: 'warn',
    },
    {
      code: 'EXP',
      th: 'หมดอายุ / ใช้ก่อน',
      en: 'Use by / Expiry',
      means: t('เรื่องความปลอดภัย ใช้ได้ถึงวันนี้เท่านั้น', 'Safety: use up to this date only.'),
      action: t('เลยวันแล้วทิ้งทันที แม้ดูและดมแล้วปกติ', 'Past the date, bin it, even if it looks and smells normal.'),
      tone: 'danger',
    },
  ];

  const formats = [
    { origin: t('ไทย', 'Thailand'), printed: '15/03/70', reads: t('15 มี.ค. 2570 (ปี พ.ศ.)', '15 Mar 2027 (Buddhist year 2570)') },
    { origin: t('สหรัฐฯ', 'United States'), printed: '04/05/2027', reads: t('5 เม.ย. 2027 (เดือนก่อนวัน)', '5 Apr 2027 (month first)') },
    { origin: t('ญี่ปุ่น', 'Japan'), printed: '2027.04.05', reads: t('5 เม.ย. 2027 (ปี.เดือน.วัน)', '5 Apr 2027 (year.month.day)') },
  ];

  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INFOGRAPHIC 5.1</span>
          <h3>{ph(t('อ่านวันที่บนฉลากให้ถูก: 3 คำที่ต้องแยกให้ออก', 'Reading Date Labels: Three Words to Tell Apart'))}</h3>
        </div>
      </div>

      <div className="triage-grid">
        {marks.map((m) => (
          <div className={`triage-card ${m.tone}`} key={m.code}>
            <div className="triage-top">
              {m.tone === 'danger' ? <AlertTriangle size={18} /> : m.tone === 'warn' ? <Tag size={18} /> : <CheckCircle2 size={18} />}
              <strong>
                <span className="mono">{m.code}</span> · {t(m.th, m.en)}
              </strong>
            </div>
            <p style={{ margin: 0, fontSize: '0.86rem' }}>{ph(m.means)}</p>
            <p style={{ margin: 0, fontSize: '0.84rem', fontWeight: 600 }}>{ph(m.action)}</p>
          </div>
        ))}
      </div>

      <div className="sub-panel" style={{ marginTop: '0.9rem' }}>
        <strong style={{ color: 'var(--teal-dark)', fontSize: '0.9rem' }}>
          {t('วันที่เดียวกัน เขียนคนละแบบ', 'Same date, different formats')}
        </strong>
        <div className="rule-24-grid">
          {formats.map((f) => (
            <div key={f.printed}>
              <strong>{f.origin}</strong>
              <span className="mono">{f.printed}</span>
              <br />
              {ph(f.reads)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 5.2: Opened-pack clock (earlier date wins)
   ===================================================================== */
export function OpenedPackInfographic() {
  const { t } = useLang();
  const items = [
    {
      n: '01',
      labelTh: 'มายองเนส',
      labelEn: 'Mayonnaise',
      spec: t('เปิด 1 · หมดอายุ 20', 'Opened 1st · EXP 20th'),
      detailTh: 'ฉลากบอกหลังเปิดใช้ภายใน 30 วัน ซึ่งจะเลยไปถึงวันที่ 30 แต่วันหมดอายุที่พิมพ์ไว้คือวันที่ 20 มาถึงก่อน จึงต้องใช้ให้หมดภายในวันที่ 20',
      detailEn: 'The label allows 30 days after opening, which would run to the 30th, but the printed EXP of the 20th comes first. Finish it by the 20th.',
    },
    {
      n: '02',
      labelTh: 'กะทิกล่อง UHT',
      labelEn: 'UHT coconut milk',
      spec: t('ก่อนเปิดเก็บนอกตู้ได้', 'Shelf-stable until opened'),
      detailTh: 'ก่อนเปิดวางบนชั้นของแห้งได้ เปิดแล้วต้องแช่เย็นทันทีและใช้ภายในจำนวนวันที่กล่องระบุ เขียนวันที่เปิดบนกล่องทุกครั้ง',
      detailEn: 'Fine on the dry-store shelf while sealed. Once opened, chill it straight away and use it within the days the carton states. Write the opening date on it.',
    },
    {
      n: '03',
      labelTh: 'ของกระป๋อง',
      labelEn: 'Canned food',
      spec: t('ห้ามเก็บในกระป๋อง', 'Never store in the can'),
      detailTh: 'ปลากระป๋อง สับปะรด ข้าวโพด ที่เปิดแล้ว ถ่ายใส่กล่องฟู้ดเกรดมีฝา ติดป้ายวันที่เปิด แล้วแช่เย็นทันที',
      detailEn: 'Opened tuna, pineapple or corn goes into a lidded food-grade container, labelled with the opening date, and into the chiller.',
    },
    {
      n: '04',
      labelTh: 'เนื้อละลายน้ำแข็ง',
      labelEn: 'Thawed meat',
      spec: t('ไก่/เนื้อบด 1–2 วัน', 'Poultry/mince 1–2 days'),
      detailTh: 'ละลายในตู้เย็นแล้ว ไก่ เนื้อบด และอาหารทะเลใช้ภายใน 1–2 วัน เนื้อหมูและเนื้อวัวชิ้นใหญ่ภายใน 3–5 วัน ติดป้ายวันที่ละลาย และห้ามแช่แข็งซ้ำโดยไม่ปรุงสุก',
      detailEn: 'After thawing in the chiller: poultry, mince and seafood within 1–2 days, whole cuts of pork and beef within 3–5 days. Label the thaw date. Never refreeze raw.',
    },
  ];
  const [active, setActive] = useState(0);

  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INTERACTIVE INFOGRAPHIC 5.2</span>
          <h3>{ph(t('เปิดแล้วนับใหม่: วันที่มาถึงก่อนเป็นตัวกำหนด (คลิกแต่ละตัวอย่าง)', 'Once Opened, the Earlier Date Wins (tap each example)'))}</h3>
        </div>
      </div>

      <div className="sink-flow">
        {items.map((s, idx) => (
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

      <div className="board-detail" style={{ borderLeftColor: 'var(--terracotta)' }}>
        <strong style={{ color: 'var(--teal-dark)' }}>
          {items[active].n}. {t(items[active].labelTh, items[active].labelEn)}
        </strong>
        <p style={{ margin: '0.35rem 0 0', fontSize: '0.9rem' }}>{ph(t(items[active].detailTh, items[active].detailEn))}</p>
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 5.3: In-house date label + 7-day count
   ===================================================================== */
export function InHouseLabelInfographic() {
  const { t } = useLang();
  const days = [
    { th: 'จ.', en: 'Mon' },
    { th: 'อ.', en: 'Tue' },
    { th: 'พ.', en: 'Wed' },
    { th: 'พฤ.', en: 'Thu' },
    { th: 'ศ.', en: 'Fri' },
    { th: 'ส.', en: 'Sat' },
    { th: 'อา.', en: 'Sun' },
  ];
  const chart = [
    { th: 'ไก่ดิบ เนื้อบด อาหารทะเลดิบ', en: 'Raw poultry, mince, raw seafood', life: t('1–2 วัน', '1–2 days') },
    { th: 'เนื้อหมู/เนื้อวัวดิบชิ้นใหญ่', en: 'Raw whole cuts of pork/beef', life: t('3–5 วัน', '3–5 days') },
    { th: 'แกง ซุป ข้าวสุก อาหารปรุงสุก', en: 'Curries, soups, cooked rice, cooked dishes', life: t('3 วัน', '3 days') },
    { th: 'ผลไม้หั่น ผักสลัดล้างแล้ว', en: 'Cut fruit, washed salad leaves', life: t('1–2 วัน', '1–2 days') },
    { th: 'กะทิสดคั้นเอง', en: 'Fresh-pressed coconut milk', life: t('ภายในวันที่คั้น', 'Same day') },
  ];

  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INFOGRAPHIC 5.3</span>
          <h3>{ph(t('ป้ายวันที่ 4 ช่อง และการนับกฎ 7 วัน', 'The 4-Field Date Label and the 7-Day Count'))}</h3>
        </div>
      </div>

      <div className="grid-2">
        <div className="sub-panel" style={{ borderTop: '4px solid var(--terracotta)' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--teal)', fontWeight: 700, marginBottom: 6 }}>
            {t('ตัวอย่างป้าย', 'SAMPLE LABEL')}
          </div>
          <div style={{ display: 'grid', gap: 4, fontSize: '0.88rem' }}>
            <div><strong>{t('ชื่อ:', 'Item:')}</strong> {t('น้ำจิ้มซีฟู้ด', 'Seafood dip')}</div>
            <div><strong>{t('ทำวันที่:', 'Made:')}</strong> {t('ส. 12 ธ.ค. 09:30 น.', 'Sat 12 Dec, 09:30')}</div>
            <div><strong>{t('ใช้ได้ถึง:', 'Use by:')}</strong> {t('ศ. 18 ธ.ค.', 'Fri 18 Dec')}</div>
            <div><strong>{t('ผู้ทำ:', 'Made by:')}</strong> {t('สมชาย', 'Somchai')}</div>
          </div>
          <p style={{ margin: '0.6rem 0 0', fontSize: '0.8rem' }}>
            {ph(t('ทำวันเสาร์ วันเสาร์คือวันที่ 1 จึงใช้ได้ถึงวันศุกร์ ถ้ามีวัตถุดิบที่เก่ากว่าในสูตร ให้นับจากวัตถุดิบนั้นแทน', 'Made Saturday, so Saturday is day 1 and Friday is the last day. If the recipe holds an older ingredient, count from that instead.'))}
          </p>
        </div>

        <div className="sub-panel">
          <div style={{ fontSize: '0.78rem', color: 'var(--teal)', fontWeight: 700, marginBottom: 6 }}>
            {t('ทำวันจันทร์ นับวันจันทร์เป็นวันที่ 1', 'MADE MONDAY, MONDAY IS DAY 1')}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            {days.map((d, i) => (
              <div
                key={d.en}
                style={{
                  background: i === 6 ? 'var(--warn-bg)' : '#ffffff',
                  border: '1px solid var(--line)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.4rem',
                  textAlign: 'center',
                  fontSize: '0.78rem',
                }}
              >
                <strong style={{ display: 'block' }}>{t(d.th, d.en)}</strong>
                <span className="mono">{t(`วันที่ ${i + 1}`, `Day ${i + 1}`)}</span>
              </div>
            ))}
            <div
              style={{
                background: 'var(--danger-bg)',
                border: '1px solid #fecdca',
                borderRadius: 'var(--radius-sm)',
                padding: '0.4rem',
                textAlign: 'center',
                fontSize: '0.78rem',
                color: 'var(--danger)',
              }}
            >
              <Trash2 size={14} style={{ display: 'block', margin: '0 auto 2px' }} />
              <strong>{t('จ. ถัดไป ทิ้ง', 'Next Mon: bin')}</strong>
            </div>
          </div>
        </div>
      </div>

      <div className="sub-panel" style={{ marginTop: '0.9rem' }}>
        <strong style={{ color: 'var(--teal-dark)', fontSize: '0.9rem' }}>
          {t('ตัวอย่างตารางอายุมาตรฐานร้าน (ตู้แช่ 0°C – 4°C)', 'Sample house shelf-life chart (chiller 0°C–4°C)')}
        </strong>
        <div style={{ display: 'grid', gap: 4, marginTop: 8 }}>
          {chart.map((c) => (
            <div
              key={c.en}
              style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: '0.85rem', borderBottom: '1px dashed var(--line)', paddingBottom: 4 }}
            >
              <span>{ph(t(c.th, c.en))}</span>
              <strong className="mono" style={{ whiteSpace: 'nowrap' }}>{c.life}</strong>
            </div>
          ))}
        </div>
        <p style={{ margin: '0.6rem 0 0', fontSize: '0.8rem' }}>
          {ph(t('แต่ละร้านกำหนดตัวเลขของตัวเองได้ แต่ของพร้อมทานที่ทำเองต้องไม่เกิน 7 วัน', 'Each restaurant sets its own numbers, but in-house ready-to-eat food never goes past 7 days.'))}
        </p>
      </div>
    </div>
  );
}

/* =====================================================================
   MODULE 5.4: Monday chiller check drill (keep or bin)
   ===================================================================== */
export function ShelfLifeDrill() {
  const { t } = useLang();
  const [picked, setPicked] = useState({});

  const cases = [
    {
      id: 's1',
      promptTh: 'กล่องซอสพริกในตู้แช่ ไม่มีป้ายวันที่ ดูสดและกลิ่นปกติ',
      promptEn: 'A tub of chilli sauce in the chiller has no date label. It looks fresh and smells normal.',
      keep: false,
      explainTh: 'ทิ้ง ไม่มีป้ายแปลว่าไม่มีใครรู้ว่าทำเมื่อไร กลิ่นและหน้าตาบอกความปลอดภัยไม่ได้',
      explainEn: 'Bin it. Without a label nobody knows when it was made, and looks or smell prove nothing about safety.',
    },
    {
      id: 's2',
      promptTh: 'แกงเขียวหวาน ป้ายเขียนว่าทำวันศุกร์ ตารางร้านกำหนดแกงไว้ 3 วัน วันนี้วันจันทร์',
      promptEn: 'Green curry labelled as made on Friday. The house chart gives curries 3 days. Today is Monday.',
      keep: false,
      explainTh: 'ทิ้ง ศุกร์คือวันที่ 1 อาทิตย์คือวันที่ 3 วันจันทร์จึงเลยกำหนดแล้ว และต้มซ้ำก็ไม่ช่วย',
      explainEn: 'Bin it. Friday is day 1 and Sunday is day 3, so Monday is past the limit. Reboiling will not fix it.',
    },
    {
      id: 's3',
      promptTh: 'แฮมเปิดเมื่อวันเสาร์ ฉลากบอกหลังเปิดใช้ภายใน 3 วัน วันนี้วันจันทร์ ป้ายวันที่เปิดติดครบ',
      promptEn: 'Ham opened on Saturday, label says use within 3 days of opening. Today is Monday and the opening date is marked.',
      keep: true,
      explainTh: 'ใช้ได้ วันนี้เป็นวันสุดท้าย ย้ายมาไว้ด้านหน้าและใช้ก่อนในรอบเช้า ถ้าเหลือหลังปิดร้านให้ทิ้ง',
      explainEn: 'Keep it. Today is its last day: move it to the front and use it first. Anything left at close goes in the bin.',
    },
    {
      id: 's4',
      promptTh: 'โยเกิร์ตยังไม่เปิด เลยวันควรบริโภคก่อนมา 1 วัน',
      promptEn: 'A sealed yoghurt one day past its best-before date.',
      keep: false,
      explainTh: 'ไม่ใช้กับลูกค้า วันควรบริโภคก่อนเป็นเรื่องคุณภาพ ร้านไม่เสิร์ฟของที่เลยวันนี้ แยกออกและจดลงบันทึกของเสีย',
      explainEn: 'Not for guests. Best before is about quality and the restaurant serves nothing past it. Pull it and log it as waste.',
    },
  ];

  return (
    <div className="infographic-frame">
      <div className="infographic-head">
        <div>
          <span className="info-pill">INTERACTIVE DRILL 5.4</span>
          <h3>{ph(t('เช็กตู้แช่เช้าวันจันทร์: ใช้ต่อ หรือ ทิ้ง?', 'Monday Chiller Check: Keep or Bin?'))}</h3>
        </div>
      </div>

      <div className="grid-2">
        {cases.map((c) => {
          const choice = picked[c.id];
          const answered = choice !== undefined;
          const right = answered && choice === c.keep;
          return (
            <div className="drill-card" key={c.id}>
              <p style={{ margin: '0 0 0.85rem', fontWeight: 600, color: 'var(--ink)' }}>{ph(t(c.promptTh, c.promptEn))}</p>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: answered ? '0.75rem' : 0 }}>
                <button
                  type="button"
                  className={`btn btn-sm ${choice === true ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setPicked((p) => ({ ...p, [c.id]: true }))}
                >
                  {t('ใช้ต่อได้', 'Keep')}
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${choice === false ? 'btn-accent' : 'btn-secondary'}`}
                  onClick={() => setPicked((p) => ({ ...p, [c.id]: false }))}
                >
                  {t('ทิ้ง / ไม่ใช้', 'Bin / pull')}
                </button>
              </div>
              {answered && (
                <div className={`alert ${right ? 'alert-success' : 'alert-warn'}`} style={{ marginBottom: 0 }}>
                  {right ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                  <span style={{ fontSize: '0.84rem' }}>{ph(t(c.explainTh, c.explainEn))}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
