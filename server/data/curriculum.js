/**
 * Food Handler Program — 5-Hour Multimedia & Infographic Curriculum (300 Minutes)
 * 5 Core Modules x 60 Minutes (4 Visual Chapters x 15 Minutes per Module)
 * Aligned with R&B Transolution Fastwork Program & Thailand Dept. of Health Standards.
 */
export const COURSE_METADATA = {
  code: 'RNB-FH-101',
  titleTh: 'หลักสูตรผู้สัมผัสอาหารออนไลน์ 5 ชั่วโมง (Food Handler Program)',
  titleEn: '5-Hour Online Food Handler Training Program',
  providerTh: 'อาร์แอนด์บี ทานโซลูชั่น (R&B Transolution)',
  providerEn: 'R&B Transolution',
  audienceTh: 'พนักงานครัว พนักงานเสิร์ฟ และผู้ประกอบการร้านอาหาร คาเฟ่ โรงแรม',
  audienceEn: 'Kitchen staff, service personnel, and restaurant, cafe, and hotel operators',
  estimatedMinutes: 300,
  totalHours: 5,
  passingScorePercent: 85,
  totalExamQuestions: 20,
  retakeCooldownHours: 6,
};

export const CURRICULUM_MODULES = [
  {
    id: 'mod-1-hygiene',
    order: 1,
    durationMin: 60,
    code: 'MODULE 01',
    accent: '#01687B',
    titleTh: 'สุขอนามัยส่วนบุคคล',
    titleEn: 'Personal Hygiene',
    summaryTh:
      'เรียนรู้การล้างมือ 7 ขั้นตอนแบบเห็นภาพ มาตรฐานการแต่งกายในครัวและหน้าร้าน เกณฑ์คัดกรองอาการป่วย 48 ชั่วโมง และกรณีศึกษาจริงหน้างาน',
    summaryEn:
      'Visual 7-step handwashing guide, kitchen and service grooming anatomy, 48-hour illness exclusion triage, and real shift case drills.',
    keyMetrics: [
      { value: '60 นาที', valueEn: '60 Min', labelTh: 'เวลาเรียนมาตรฐานบทนี้', labelEn: 'Accredited study time' },
      { value: '20 วินาที', valueEn: '20 Sec', labelTh: 'ระยะเวลาฟอกสบู่ 7 ขั้นตอน', labelEn: 'Minimum 7-step soap scrub' },
      { value: '48 ชม.', valueEn: '48 Hrs', labelTh: 'หยุดงานหลังอาการท้องเสียหายสนิท', labelEn: 'Post-symptom exclusion rule' },
    ],
    chapters: [
      {
        id: 'ch-1-1',
        durationMin: 15,
        visualId: 'handwashing-7-steps',
        badgeTh: 'บทที่ 1.1 • อินโฟกราฟิก 7 ขั้นตอน',
        badgeEn: 'CHAPTER 1.1 • 7-STEP INFOGRAPHIC',
        titleTh: 'การล้างมือ 7 ขั้นตอน และจังหวะที่ต้องล้างมือทุกครั้ง',
        titleEn: '7-Step Handwashing Sequence & Mandatory Wash Triggers',
        narrationTh:
          'มือของผู้สัมผัสอาหารคือพาหะหลักของเชื้ออาหารเป็นพิษ เช่น ซัลโมเนลลา และโนโรไวรัส การล้างมือที่ถูกต้องต้องใช้น้ำไหลผ่านและสบู่เหลว ฟอกครบทั้ง 7 ขั้นตอนอย่างน้อย 20 วินาที และเช็ดด้วยกระดาษใช้ครั้งเดียวเท่านั้น การสวมถุงมือไม่เคยแทนที่การล้างมือได้ ต้องล้างมือทุกครั้งก่อนสวมถุงมือและทุกครั้งที่เปลี่ยนวัตถุดิบ',
        narrationEn:
          'Food handler hands are the primary vector for pathogens such as Salmonella and Norovirus. Proper handwashing requires running water and liquid soap across all 7 steps for at least 20 seconds, dried with single-use paper towels. Gloves never replace handwashing—always wash before putting on gloves and between tasks.',
        highlightsTh: [
          'ฟอกสบู่ครบ 7 จุด (ฝ่ามือ หลังมือ ซอกนิ้ว หลังนิ้ว หัวแม่มือ ปลายนิ้ว และข้อมือ) นานอย่างน้อย 20 วินาที',
          'ล้างมือทันทีหลังเข้าห้องน้ำ หลังจับเนื้อดิบ/ไข่ดิบ หลังจับเงินสด โทรศัพท์ ถังขยะ หรือสัมผัสใบหน้า',
          'เช็ดมือด้วยกระดาษเช็ดมือแบบใช้ครั้งเดียวหรือเครื่องเป่าลม ห้ามเช็ดกับผ้ากันเปื้อนหรือผ้าเช็ดจาน',
        ],
        highlightsEn: [
          'Scrub all 7 hand zones (palms, backs, interlaced fingers, knuckles, thumbs, fingertips, wrists) for at least 20 seconds.',
          'Wash immediately after restroom breaks, raw meat/eggs, cash, phones, waste handling, or touching face/hair.',
          'Dry with single-use paper towels or hot-air dryer—never wipe hands on aprons or dishcloths.',
        ],
        doTh: ['ล้างมือก่อนสวมถุงมือทุกครั้ง', 'เปลี่ยนถุงมือใหม่ทันทีเมื่อสลับจากของดิบไปอาหารพร้อมเสิร์ฟ'],
        dontTh: ['ห้ามล้างถุงมือใช้แล้วทิ้งด้วยสบู่เพื่อนำมาใช้ซ้ำ', 'ห้ามใช้เจลแอลกอฮอล์แทนการล้างมือด้วยสบู่เมื่อมือเปื้อนคราบอาหาร'],
        doEn: ['Wash hands thoroughly before putting on fresh gloves', 'Change gloves immediately when switching from raw to ready-to-eat tasks'],
        dontEn: ['Never wash and reuse disposable gloves', 'Never use alcohol sanitizer as a substitute for soap when hands are soiled'],
      },
      {
        id: 'ch-1-2',
        durationMin: 15,
        visualId: 'attire-anatomy',
        badgeTh: 'บทที่ 1.2 • แผนภาพการแต่งกาย',
        badgeEn: 'CHAPTER 1.2 • GROOMING ANATOMY',
        titleTh: 'มาตรฐานเครื่องแต่งกายและสุขลักษณะในครัวและหน้าร้าน',
        titleEn: 'Food Handler Attire & Grooming Inspection Standard',
        narrationTh:
          'ก่อนเข้าพื้นที่ประกอบอาหาร พนักงานทุกคนต้องตรวจเช็กเครื่องแต่งกายตั้งแต่ศีรษะจรดปลายเท้า สวมหมวกคลุมผมให้มิดชิดทุกเส้น ตัดเล็บสั้นไม่ทาเล็บ ถอดแหวน นาฬิกา และสร้อยข้อมือทุกชิ้น สวมผ้ากันเปื้อนสะอาดและรองเท้าหุ้มส้นกันลื่น และต้องถอดผ้ากันเปื้อนแขวนไว้นอกห้องน้ำทุกครั้ง',
        narrationEn:
          'Before stepping onto the line, inspect your uniform head to toe: enclose all hair in a cap or hairnet, keep nails short and unpolished, remove rings, watches, and bracelets, wear a clean apron with closed-toe slip-resistant shoes, and always remove your apron before entering a restroom.',
        highlightsTh: [
          'เก็บผมให้มิดชิดด้วยหมวกหรือเน็ตคลุมผม (รวมถึงที่ครอบเคราหากไว้หนวดเครา)',
          'เล็บสั้น สะอาด ไม่ทาเล็บ ไม่ต่อเล็บเจล/อะคริลิก และงดสวมเครื่องประดับทุกชนิดในครัว',
          'ถอดผ้ากันเปื้อนแขวนไว้จุดที่จัดเตรียมก่อนเข้าห้องน้ำหรือออกนอกโซนครัวทุกครั้ง',
        ],
        highlightsEn: [
          'Enclose 100% of hair in a hairnet or kitchen cap (and beard net where applicable).',
          'Keep nails short, clean, unpolished, and remove rings, watches, bracelets, and dangling earrings.',
          'Always hang aprons outside restrooms and outside waste disposal areas.',
        ],
        doTh: ['สวมรองเท้าหุ้มส้นกันลื่นเฉพาะในพื้นที่ปฏิบัติงาน', 'เปลี่ยนชุดยูนิฟอร์มสะอาดใหม่ทุกกะการทำงาน'],
        dontTh: ['ห้ามใส่ผ้ากันเปื้อนเข้าห้องน้ำหรือออกไปสูบบุหรี่นอกร้าน', 'ห้ามเคี้ยวหมากฝรั่ง รับประทานอาหาร หรือวางโทรศัพท์มือถือบนโต๊ะเตรียมอาหาร'],
        doEn: ['Wear dedicated closed-toe slip-resistant kitchen footwear', 'Start every shift in a freshly laundered uniform'],
        dontEn: ['Never wear your apron inside the restroom or outside smoking areas', 'Never chew gum, snack, or place personal phones on food prep counters'],
      },
      {
        id: 'ch-1-3',
        durationMin: 15,
        visualId: 'illness-triage',
        badgeTh: 'บทที่ 1.3 • เกณฑ์คัดกรองสุขภาพ',
        badgeEn: 'CHAPTER 1.3 • CLINICAL TRIAGE',
        titleTh: 'การคัดกรองอาการเจ็บป่วย กฎ 48 ชั่วโมง และการจัดการแผลเปิด',
        titleEn: 'Illness Exclusion Policy, 48-Hour Rule & Safe Wound Care',
        narrationTh:
          'พนักงานที่ท้องเสีย อาเจียน ตัวเหลืองตาเหลือง หรือมีไข้เจ็บคอ ห้ามสัมผัสอาหารเด็ดขาดและต้องหยุดพักอย่างน้อย 48 ชั่วโมงหลังอาการหายสนิท ส่วนแผลมีดบาดเล็กน้อยที่ไม่ติดเชื้อต้องล้างสะอาด ปิดพลาสเตอร์กันน้ำสีน้ำเงินที่มองเห็นได้ชัดหากหลุดลงอาหาร และสวมถุงมือยางทับตลอดเวลา',
        narrationEn:
          'Staff experiencing diarrhea, vomiting, jaundice, or fever with sore throat must be excluded from food duties until symptom-free for at least 48 hours. Minor non-infected hand cuts require thorough cleaning, a high-visibility blue waterproof bandage, and a disposable glove sealed over top.',
        highlightsTh: [
          'อาการต้องห้ามเข้าครัวทันที: ท้องเสีย อาเจียน ดีซ่าน (ตาเหลือง) ไข้ร่วมกับเจ็บคอ หรือแผลมีหนอง',
          'โรคทางเดินอาหารต้องพักงานจนกว่าอาการหายสนิทอย่างน้อย 48 ชั่วโมงก่อนกลับเข้าปฏิบัติงาน',
          'แผลสดเล็กน้อยที่มือ: ล้างแผล + ปิดพลาสเตอร์กันน้ำสีน้ำเงิน + สวมถุงมือยางใช้แล้วทิ้งทับ',
        ],
        highlightsEn: [
          'Mandatory immediate exclusion: diarrhea, vomiting, jaundice, fever with sore throat, or infected pus wounds.',
          'Gastrointestinal illness requires at least 48 symptom-free hours before resuming food contact duties.',
          'Minor clean hand cuts: wash + high-visibility blue waterproof plaster + disposable glove over top.',
        ],
        doTh: ['แจ้งหัวหน้างานทันทีที่มีอาการท้องเสียหรืออาเจียนโดยไม่ปกปิด', 'เก็บใบรับรองตรวจสุขภาพประจำปีไว้ที่ร้านพร้อมตรวจสอบ'],
        dontTh: ['ห้ามใช้พลาสเตอร์สีเนื้อหรือผ้าก๊อซสีขาวโดยไม่สวมถุงมือทับ', 'ห้ามฝืนทำงานครัวขณะมีอาการท้องเสียแม้จะกินยาหยุดถ่ายแล้ว'],
        doEn: ['Report diarrhea, vomiting, or skin infections to your supervisor immediately', 'Keep annual medical examination records on file at the establishment'],
        dontEn: ['Never use skin-toned plasters or uncovered gauze on food-handling hands', 'Never work on the food line while sick even after taking anti-diarrheal medication'],
      },
      {
        id: 'ch-1-4',
        durationMin: 15,
        visualId: 'hygiene-scenario',
        badgeTh: 'บทที่ 1.4 • กรณีศึกษาหน้างาน',
        badgeEn: 'CHAPTER 1.4 • SHIFT CASE DRILL',
        titleTh: 'สถานการณ์จำลอง: การตัดสินใจด้านสุขอนามัยในชั่วโมงเร่งด่วน',
        titleEn: 'Shift Drill: Hygiene Decisions During Peak Service',
        narrationTh:
          'ในช่วงเวลาเร่งด่วนของร้านอาหาร พนักงานมักถูกล่อใจให้ลดขั้นตอน เช่น รับเงินสดลูกค้าแล้วไปตักสลัดต่อทันที หรือเช็ดเหงื่อแล้วจับช้อนเสิร์ฟ กรณีศึกษาในบทนี้ฝึกให้คุณแยกแยะจุดเสี่ยงและตัดสินใจได้อย่างถูกต้องภายในเสี้ยววินาที',
        narrationEn:
          'During peak lunch or dinner service, shortcuts like handling guest cash and immediately plating salads create serious contamination events. Practice spotting these triggers and responding correctly under pressure.',
        highlightsTh: [
          'พนักงานเสิร์ฟที่รับเงินสดหรือสัมผัสโทรศัพท์ต้องล้างมือด้วยสบู่ 20 วินาทีก่อนหยิบจับอาหารหรือจัดเครื่องดื่ม',
          'ห้ามชิมอาหารด้วยนิ้วมือหรือช้อนตักในหม้อโดยตรง — ต้องตักแบ่งใส่ช้อนชิมแยกต่างหากแล้วล้างทันที',
          'หัวหน้ากะควรตรวจเช็กความพร้อมของอ่างล้างมือ สบู่เหลว และกระดาษเช็ดมือก่อนเปิดร้านทุกวัน',
        ],
        highlightsEn: [
          'Servers touching cash or phones must perform a 20-second soap wash before handling ready-to-eat food or garnishes.',
          'Never taste food with fingers or dip a tasting spoon back into the pot—use a clean single-use tasting spoon.',
          'Shift leads must verify handwash sinks are stocked with liquid soap and paper towels at every opening check.',
        ],
        doTh: ['ใช้ช้อนชิมแบบครั้งเดียวแล้วล้างทุกครั้งที่ชิมรสชาติอาหาร', 'จัดวางอ่างล้างมือให้เข้าถึงง่ายโดยไม่มีของวางกีดขวาง'],
        dontTh: ['ห้ามจุ่มช้อนที่ชิมแล้วกลับลงไปคนในหม้อซุปหรือแกง', 'ห้ามวางขวดน้ำส่วนตัวหรือแก้วกาแฟของพนักงานไว้ข้างเขียงเตรียมอาหาร'],
        doEn: ['Use a clean dedicated tasting spoon once and place it directly in dishwash', 'Keep dedicated handwashing sinks unobstructed and stocked at all times'],
        dontEn: ['Never double-dip a tasting spoon back into a soup or sauce pot', 'Never store staff beverage cups next to prep cutting boards'],
      },
    ],
    knowledgeCheck: {
      questionTh: 'พนักงานครัวมีแผลมีดบาดเล็กน้อยที่นิ้วมือและไม่มีอาการติดเชื้อ ควรปฏิบัติอย่างไรก่อนกลับไปเตรียมอาหาร?',
      questionEn: 'A kitchen staff member has a small, non-infected cut on a finger. What is the correct action before returning to food prep?',
      optionsTh: [
        'ล้างแผลด้วยน้ำเปล่าแล้วทำงานต่อได้ทันที',
        'ล้างแผล ปิดพลาสเตอร์กันน้ำสีเห็นชัด (เช่น สีน้ำเงิน) และสวมถุงมือใช้แล้วทิ้งทับ',
        'พันผ้าก๊อซสีขาวโดยไม่ต้องสวมถุงมือเพื่อให้แผลระบายอากาศ',
        'ทายาฆ่าเชื้อแล้วใช้มืออีกข้างหยิบอาหารแทน',
      ],
      optionsEn: [
        'Rinse with plain water and continue prepping immediately',
        'Clean the wound, apply a high-visibility waterproof bandage (e.g., blue), and wear a disposable glove over it',
        'Wrap with white gauze without a glove so the wound can breathe',
        'Apply antiseptic and handle food using only the other hand',
      ],
      correctIndex: 1,
    },
  },
  {
    id: 'mod-2-contamination',
    order: 2,
    durationMin: 60,
    code: 'MODULE 02',
    accent: '#014855',
    titleTh: 'การป้องกันการปนเปื้อน',
    titleEn: 'Cross-Contamination & Hazard Prevention',
    summaryTh:
      'แผนภาพอันตราย 4 ประเภทในอาหาร ระบบเขียงและมีดแยก 6 สีแบบโต้ตอบได้ การควบคุมสารก่อภูมิแพ้ 9 ชนิด และมาตรฐานการเสิร์ฟอย่างถูกสุขลักษณะ',
    summaryEn:
      'Visual 4-hazard matrix, interactive 6-color kitchen chopping board system, top-9 allergen cross-contact control, and hygienic table service anatomy.',
    keyMetrics: [
      { value: '60 นาที', valueEn: '60 Min', labelTh: 'เวลาเรียนมาตรฐานบทนี้', labelEn: 'Accredited study time' },
      { value: '4 กลุ่ม', valueEn: '4 Hazards', labelTh: 'ชีวภาพ เคมี กายภาพ และภูมิแพ้', labelEn: 'Bio, Chem, Physical, Allergen' },
      { value: '6 สีมาตรฐาน', valueEn: '6 Colors', labelTh: 'ระบบเขียงแยกประเภทวัตถุดิบ', labelEn: 'Color-coded prep boards' },
    ],
    chapters: [
      {
        id: 'ch-2-1',
        durationMin: 15,
        visualId: 'hazards-4-matrix',
        badgeTh: 'บทที่ 2.1 • แผนภาพอันตราย 4 ประเภท',
        badgeEn: 'CHAPTER 2.1 • 4-HAZARD MATRIX',
        titleTh: 'ทำความรู้จักอันตรายในอาหาร 4 ประเภทหลัก',
        titleEn: 'The Four Categories of Food Safety Hazards',
        narrationTh:
          'อันตรายในอาหารแบ่งออกเป็น 4 กลุ่มสำคัญ ได้แก่ อันตรายทางชีวภาพจากแบคทีเรียและไวรัส อันตรายทางเคมีจากน้ำยาทำความสะอาดและยาฆ่าแมลง อันตรายทางกายภาพจากเศษแก้วและฝอยขัดหม้อ และสารก่อภูมิแพ้ เช่น ถั่วและอาหารทะเลที่อาจรุนแรงถึงชีวิตได้',
        narrationEn:
          'Food safety hazards fall into four distinct categories: biological pathogens such as bacteria and viruses, chemical residues like sanitizers and pesticides, physical debris like glass or steel wool, and allergens such as peanuts and shellfish that can cause severe reactions.',
        highlightsTh: [
          'ชีวภาพ (Biological): Salmonella ในไข่และไก่ดิบ, E. coli, Listeria, Bacillus cereus ในข้าวสุกที่ทิ้งไว้นาน, ไวรัส Norovirus',
          'เคมี (Chemical): น้ำยาล้างจาน น้ำยาฆ่าเชื้อ สารกำจัดแมลง ภาชนะที่ไม่ใช่ Food Grade และสารเคมีตกค้างในผัก',
          'กายภาพ (Physical): เศษแก้วแตก เส้นลวดฝอยขัดหม้อ พลาสติกจากปากถุง เศษเล็บ เส้นผม และเครื่องประดับ',
          'สารก่อภูมิแพ้ (Allergens): ถั่วลิสง ถั่วเปลือกแข็ง กุ้ง/ปู/หอย ปลา ไข่ นม กลูเตน ถั่วเหลือง และงา',
        ],
        highlightsEn: [
          'Biological: Salmonella in raw poultry/eggs, E. coli, Listeria, Bacillus cereus in mishandled cooked rice, and Norovirus.',
          'Chemical: Detergents, sanitizers, pest sprays, non-food-grade containers, and produce pesticide residues.',
          'Physical: Chipped glass, metal scouring strands, plastic bag corners, bone splinters, hair, and jewelry.',
          'Allergens: Peanuts, tree nuts, crustacean shellfish, fish, eggs, milk, wheat/gluten, soy, and sesame.',
        ],
        doTh: ['ล้างผักและผลไม้ด้วยน้ำสะอาดไหลผ่านเพื่อลดสารเคมีและดินโคลน', 'ใช้แปรงขัดไนลอนหรือแผ่นใยขัดคุณภาพดีแทนฝอยเหล็กที่หลุดลุ่ยง่าย'],
        dontTh: ['ห้ามใช้แก้วหรือขวดแก้วใกล้ถังน้ำแข็งหรือโซนเตรียมอาหารเปิด', 'ห้ามนำถุงพลาสติกรีไซเคิลหรือภาชนะที่ไม่ใช่ Food Grade มาบรรจุอาหารร้อน'],
        doEn: ['Wash fresh produce under clean running water to remove soil and residues', 'Use durable nylon brushes or intact pads instead of fraying steel wool'],
        dontEn: ['Never bring fragile glassware near open ice bins or prep counters', 'Never pack hot foods in non-food-grade plastics or recycled bags'],
      },
      {
        id: 'ch-2-2',
        durationMin: 15,
        visualId: 'cutting-boards-6-color',
        badgeTh: 'บทที่ 2.2 • ระบบเขียงแยกสีแบบอินเทอร์แอคทีฟ',
        badgeEn: 'CHAPTER 2.2 • INTERACTIVE 6-COLOR BOARDS',
        titleTh: 'ระบบเขียงและมีดแยก 6 สี เพื่อตัดวงจรการปนเปื้อนข้าม',
        titleEn: 'Interactive 6-Color Chopping Board & Utensil System',
        narrationTh:
          'การปนเปื้อนข้ามเกิดบ่อยที่สุดเมื่อใช้เขียงหรือมีดเล่มเดียวหั่นทั้งเนื้อดิบและผักสด ระบบเขียงแยก 6 สีช่วยลดความผิดพลาดของทีมครัวได้อย่างชัดเจน ลองคลิกเลือกแต่ละสีในแผนภาพเพื่อดูวัตถุดิบที่ใช้ร่วมกันได้และข้อห้ามของแต่ละสี',
        narrationEn:
          'Cross-contamination happens most often when one knife or cutting board is shared between raw protein and fresh garnish. A 6-color coding standard eliminates guesswork on a busy line. Select each board color below to review its exact assignment.',
        highlightsTh: [
          'แยกพื้นที่เตรียมของดิบ (Raw Prep) ออกจากพื้นที่จัดจานอาหารพร้อมเสิร์ฟ (Ready-to-Eat) อย่างเด็ดขาด',
          'หลังใช้งานเขียงหรือมีดทุกครั้ง ต้องล้างด้วยน้ำยา ล้างน้ำสะอาด และฆ่าเชื้อ ไม่ใช่แค่เช็ดด้วยผ้าชุบน้ำ',
          'แยกผ้าเช็ดโต๊ะลูกค้า ผ้าเช็ดเคาน์เตอร์ครัว และผ้าจับของร้อนออกจากกันด้วยสีหรือป้ายชัดเจน',
        ],
        highlightsEn: [
          'Physically separate raw ingredient prep areas from ready-to-eat plating and garnish stations.',
          'Always wash, rinse, and sanitize knives and boards between tasks—never just wipe with a damp cloth.',
          'Color-code dining cloths, kitchen sanitizer cloths, and dry hot-pan towels so they never mix.',
        ],
        doTh: ['ตรวจสอบสภาพเขียงสม่ำเสมอ เปลี่ยนใหม่เมื่อมีร่องลึกที่สะสมเชื้อโรค', 'แยกคีมคีบของดิบออกจากคีมคีบอาหารสุกบนไลน์เตา'],
        dontTh: ['ห้ามใช้เขียงสีเหลือง (ไก่ดิบ) มาหั่นแตงกวาหรือผลไม้เด็ดขาด', 'ห้ามใช้ผ้าเช็ดเคาน์เตอร์มาเช็ดขอบจานอาหารก่อนเสิร์ฟลูกค้า'],
        doEn: ['Replace heavily scored cutting boards that trap bacteria inside deep grooves', 'Keep separate tongs for placing raw meat vs. plating cooked food'],
        dontEn: ['Never slice salad vegetables on a yellow raw-poultry board', 'Never wipe food plate rims with a kitchen counter rag'],
      },
      {
        id: 'ch-2-3',
        durationMin: 15,
        visualId: 'allergen-service-diagram',
        badgeTh: 'บทที่ 2.3 • สารก่อภูมิแพ้และมาตรฐานการเสิร์ฟ',
        badgeEn: 'CHAPTER 2.3 • ALLERGENS & SAFE SERVICE',
        titleTh: 'การจัดการสารก่อภูมิแพ้ และวิธีจับจาน แก้ว และน้ำแข็งอย่างถูกสุขลักษณะ',
        titleEn: 'Allergen Cross-Contact Control & Hygienic Table Service',
        narrationTh:
          'ความร้อนจากการผัดหรือทอดไม่สามารถทำลายโปรตีนสารก่อภูมิแพ้ได้ การหยิบกุ้งออกจากจานแล้วเสิร์ฟต่อจึงเป็นอันตรายร้ายแรง นอกจากนี้พนักงานเสิร์ฟต้องจับจานที่ขอบนอก จับแก้วที่ก้านหรือฐาน และตักน้ำแข็งด้วยที่ตักด้ามจับเฉพาะเท่านั้น',
        narrationEn:
          'Cooking heat does not neutralize food allergens—simply picking shrimp off a dish still risks anaphylaxis. For table service, hold plates by the outer rim, glasses by the stem or lower base, and always scoop ice with a dedicated handled scoop.',
        highlightsTh: [
          'เมื่อลูกค้าแจ้งแพ้อาหาร: จดลงใบสั่งอาหารให้ชัดเจน แจ้งเชฟตรง ปรุงด้วยกระทะ มีด เขียง และน้ำมันสะอาดใหม่',
          'จับจานที่ขอบนอก ห้ามใช้นิ้วหัวแม่มือกดลงบนพื้นที่อาหาร และจับช้อนส้อมเฉพาะบริเวณด้ามจับ',
          'ใช้ที่ตักน้ำแข็ง (Ice Scoop) ที่มีด้ามจับ และวางเก็บในกล่องมีฝาปิดนอกถังน้ำแข็ง ห้ามใช้แก้วตักน้ำแข็งเด็ดขาด',
        ],
        highlightsEn: [
          'For allergic guests: flag tickets clearly, notify the chef, and cook fresh with sanitized pans, utensils, and clean oil.',
          'Hold plates by the outer rim (never thumb the eating surface) and hold cutlery strictly by the handles.',
          'Use a dedicated handled ice scoop stored outside the bin in a clean holder—never scoop ice with a glass.',
        ],
        doTh: ['เสิร์ฟจานปลอดสารก่อภูมิแพ้แยกต่างหากส่งตรงถึงมือลูกค้า', 'ปิดฝาถังน้ำแข็งทุกครั้งหลังตักเสร็จ'],
        dontTh: ['ห้ามเดาส่วนผสมของซอสหรือน้ำจิ้มเมื่อลูกค้าถามเรื่องอาการแพ้', 'ห้ามทิ้งที่ตักน้ำแข็งจมไว้ในน้ำแข็งเพราะด้ามจับที่มือสัมผัสจะปนเปื้อนน้ำแข็ง'],
        doEn: ['Deliver allergen-free meals separately directly to the guest', 'Keep the ice bin lid closed whenever not actively scooping'],
        dontEn: ['Never guess ingredients in house sauces when a guest asks about allergies', 'Never bury the ice scoop handle inside the ice bin'],
      },
      {
        id: 'ch-2-4',
        durationMin: 15,
        visualId: 'contamination-scenario',
        badgeTh: 'บทที่ 2.4 • กรณีศึกษาหน้างาน',
        badgeEn: 'CHAPTER 2.4 • CONTAMINATION DRILL',
        titleTh: 'กรณีศึกษา: แก้วแตกใกล้ถังน้ำแข็ง และออร์เดอร์ลูกค้าแพ้อาหารทะเล',
        titleEn: 'Incident Protocol: Broken Glass Near Ice Bin & Shellfish Allergy',
        narrationTh:
          'หากแก้วแตกใกล้ถังน้ำแข็งหรือโซนเตรียมอาหาร ต้องหยุดตักทันที ทิ้งน้ำแข็งทั้งถัง ละลายและทำความสะอาดตรวจสอบไม่ให้มีเศษแก้วใสตกค้าง และในกรณีทำออร์เดอร์ลูกค้าแพ้อาหารผิดพลาด ห้ามแค่ตักส่วนผสมออก แต่ต้องทำจานใหม่ตั้งแต่ต้นด้วยอุปกรณ์สะอาด',
        narrationEn:
          'If glass shatters near an open ice bin, stop immediately, burn and discard all ice, wash and inspect the bin thoroughly before refilling. If an allergen-free dish is accidentally contaminated, remake it completely with sanitized tools.',
        highlightsTh: [
          'แผนรับมือแก้วแตกใกล้ถังน้ำแข็ง: หยุดใช้ทันที → ทิ้งน้ำแข็ง 100% → ล้างน้ำร้อนละลายตรวจเศษแก้ว → ฆ่าเชื้อถังก่อนเติมใหม่',
          'แผนรับมืออาหารปนสารก่อภูมิแพ้: แยกจานเดิมออกทันที → ล้างมือเปลี่ยนถุงมือ → ทำใหม่ด้วยอุปกรณ์สะอาด',
        ],
        highlightsEn: [
          'Glass breakage near ice: halt service → discard 100% of ice → flush with hot water and inspect → sanitize bin before refill.',
          'Allergen cross-contact error: remove contaminated dish → wash hands/change gloves → remake completely with clean cookware.',
        ],
        doTh: ['แจ้งผู้จัดการร้านทุกครั้งเมื่อเกิดเหตุแก้วแตกในโซนอาหารหรือบาร์เครื่องดื่ม', 'ทำตารางรายการสารก่อภูมิแพ้ของทุกเมนูไว้ให้พนักงานหน้าร้านตรวจสอบได้ทันที'],
        dontTh: ['ห้ามแค่หยิบเศษแก้วชิ้นใหญ่ออกจากถังน้ำแข็งแล้วใช้น้ำแข็งที่เหลือต่อ', 'ห้ามทอดอาหารสำหรับลูกค้าแพ้กุ้งในน้ำมันกระทะเดียวกับที่เพิ่งทอดกุ้งชุบแป้ง'],
        doEn: ['Notify the duty manager immediately whenever glass breaks in bar or kitchen zones', 'Maintain an up-to-date menu allergen reference sheet at the POS and service station'],
        dontEn: ['Never simply pick out visible glass pieces and keep serving remaining ice', 'Never fry allergen-free items in the same fryer oil used for battered shrimp'],
      },
    ],
    knowledgeCheck: {
      questionTh: 'ข้อใดเป็นวิธีปฏิบัติที่ถูกต้องที่สุดในการตักน้ำแข็งสำหรับเสิร์ฟเครื่องดื่มให้ลูกค้า?',
      questionEn: 'Which practice is correct when scooping ice for guest beverages?',
      optionsTh: [
        'ใช้แก้วน้ำที่สะอาดตักน้ำแข็งจากถังโดยตรงเพื่อความรวดเร็ว',
        'ใช้มือที่สวมถุงมือหยิบน้ำแข็งใส่แก้ว',
        'ใช้ที่ตักน้ำแข็ง (Ice Scoop) ที่มีด้ามจับโดยเฉพาะ และวางเก็บนอกถังในภาชนะที่สะอาดมีฝาปิด',
        'ทิ้งที่ตักน้ำแข็งจมไว้ในน้ำแข็งเพื่อให้เย็นตลอดเวลา',
      ],
      optionsEn: [
        'Use a clean drinking glass to scoop ice directly for speed',
        'Pick up ice with gloved hands',
        'Use a dedicated handled ice scoop and store it outside the ice bin in a clean covered holder',
        'Leave the scoop buried inside the ice to keep it chilled',
      ],
      correctIndex: 2,
    },
  },
  {
    id: 'mod-3-temperature',
    order: 3,
    durationMin: 60,
    code: 'MODULE 03',
    accent: '#C85A32',
    titleTh: 'การควบคุมอุณหภูมิและการเก็บรักษา',
    titleEn: 'Temperature Control & Food Storage',
    summaryTh:
      'เทอร์โมมิเตอร์ Danger Zone 5°C–60°C แบบโต้ตอบได้ ผังการจัดเรียงตู้แช่เย็น 4 ชั้น เส้นเวลาลดอุณหภูมิและละลายน้ำแข็งอย่างปลอดภัย และระบบ FIFO/FEFO',
    summaryEn:
      'Interactive 5°C–60°C Danger Zone thermometer, 4-tier chiller stacking cutaway, rapid cooling and safe thawing timelines, and FIFO/FEFO stock rotation.',
    keyMetrics: [
      { value: '60 นาที', valueEn: '60 Min', labelTh: 'เวลาเรียนมาตรฐานบทนี้', labelEn: 'Accredited study time' },
      { value: '5°C – 60°C', valueEn: '5°C – 60°C', labelTh: 'ช่วงอุณหภูมิอันตราย', labelEn: 'Temperature Danger Zone' },
      { value: '≥ 74°C', valueEn: '≥ 74°C', labelTh: 'แกนกลางสัตว์ปีกและอุ่นซ้ำ', labelEn: 'Poultry & reheating core temp' },
    ],
    chapters: [
      {
        id: 'ch-3-1',
        durationMin: 15,
        visualId: 'temp-thermometer',
        badgeTh: 'บทที่ 3.1 • เทอร์โมมิเตอร์ Danger Zone',
        badgeEn: 'CHAPTER 3.1 • INTERACTIVE THERMOMETER',
        titleTh: 'ช่วงอุณหภูมิอันตราย (5°C – 60°C) และอุณหภูมิแกนกลางปรุงสุก',
        titleEn: 'Temperature Danger Zone (5°C–60°C) & Core Cooking Standards',
        narrationTh:
          'แบคทีเรียก่อโรคเติบโตเร็วมากระหว่าง 5 ถึง 60 องศาเซลเซียส โดยแบ่งตัวเพิ่มเป็นสองเท่าทุก 20 นาที กฎเหล็กของครัวคือ เก็บของเย็นให้เย็นจัด 0 ถึง 4 องศาเซลเซียส เก็บของร้อนให้ร้อนจัดอย่างน้อย 60 องศาเซลเซียส และวัดอุณหภูมิแกนกลางไก่และการอุ่นซ้ำให้ถึง 74 องศาเซลเซียสขึ้นไป',
        narrationEn:
          'Bacteria double every 20 minutes inside the 5°C to 60°C Danger Zone. Keep cold food cold at 0°C to 4°C, keep hot food hot at 60°C or above, and verify poultry and reheated food reach an internal core temperature of at least 74°C.',
        highlightsTh: [
          'ตู้แช่แข็ง ≤ -18°C | ตู้แช่เย็น 0°C – 4°C | พักอาหารร้อนรอเสิร์ฟ ≥ 60°C',
          'อุณหภูมิแกนกลางขั้นต่ำ: เนื้อชิ้น/ปลา ≥ 63°C | เนื้อบด/เบอร์เกอร์ ≥ 71°C | ไก่/สัตว์ปีกและอุ่นซ้ำ ≥ 74°C',
          'กฎเวลา 2 ชม./4 ชม.: อาหารเสี่ยงสูงที่อยู่ในช่วง 5°C–60°C เกิน 4 ชั่วโมง ต้องทิ้งทันที ห้ามอุ่นขายซ้ำ',
        ],
        highlightsEn: [
          'Freezer ≤ -18°C | Chiller 0°C–4°C | Hot holding ≥ 60°C.',
          'Core cooking temps: Whole cuts & fish ≥ 63°C | Ground meat ≥ 71°C | Poultry & reheating ≥ 74°C.',
          '2-Hr / 4-Hr Rule: High-risk food held cumulatively in 5°C–60°C over 4 hours must be discarded—never reheated.',
        ],
        doTh: ['จดบันทึกอุณหภูมิตู้แช่เย็นและตู้แช่แข็งอย่างน้อยวันละ 2 ครั้ง', 'ทำความสะอาดและฆ่าเชื้อหัววัดเทอร์โมมิเตอร์ก่อนและหลังวัดอาหารทุกครั้ง'],
        dontTh: ['ห้ามดูแค่สีด้านนอกของเนื้อไก่เพื่อเดาว่าสุกโดยไม่วัดแกนกลาง', 'ห้ามนำแกงหรือข้าวสุกที่ตั้งทิ้งนอกตู้เย็นเกิน 4 ชั่วโมงมาอุ่นเสิร์ฟลูกค้า'],
        doEn: ['Record chiller and freezer temperatures at least twice daily (opening & mid-shift)', 'Sanitize thermometer probes before and after every reading'],
        dontEn: ['Never judge poultry doneness by exterior color alone', 'Never reheat and serve cooked rice or curry left out over 4 hours'],
      },
      {
        id: 'ch-3-2',
        durationMin: 15,
        visualId: 'chiller-stacking',
        badgeTh: 'บทที่ 3.2 • แผนภาพการจัดเรียงตู้แช่ 4 ชั้น',
        badgeEn: 'CHAPTER 3.2 • 4-TIER CHILLER CUTAWAY',
        titleTh: 'ผังการจัดเรียงตู้แช่เย็นจากบนลงล่าง และหลัก FIFO / FEFO',
        titleEn: 'Top-to-Bottom Chiller Stacking Blueprint & FIFO/FEFO',
        narrationTh:
          'การจัดเรียงตู้แช่เย็นที่ถูกต้องต้องยึดหลักอาหารพร้อมรับประทานอยู่ชั้นบนสุด และวัตถุดิบที่มีความเสี่ยงสูงอย่างไก่ดิบอยู่ชั้นล่างสุดในถาดรองน้ำเสมอ เพื่อป้องกันเลือดหรือน้ำหยดปนเปื้อนลงอาหารชั้นล่าง พร้อมติดป้ายวันที่ทุกกล่องและหมุนเวียนตามหลัก FEFO',
        narrationEn:
          'Stack chiller shelves strictly by contamination risk: ready-to-eat items on top, raw seafood and whole cuts in the middle, ground meats lower, and raw poultry sealed in a drip tray on the very bottom. Label every container with prep and use-by dates and rotate using FEFO.',
        highlightsTh: [
          'ชั้นที่ 1 (บนสุด): อาหารพร้อมรับประทาน ผักสลัด ขนมเค้ก ซอสปรุงสุก',
          'ชั้นที่ 2: อาหารทะเลดิบ และเนื้อหมู/เนื้อวัวชิ้นใหญ่ | ชั้นที่ 3: เนื้อสับ/หมูบด | ชั้นที่ 4 (ล่างสุด): สัตว์ปีกดิบ (ไก่/เป็ด)',
          'ห้องเก็บของแห้ง: วางบนชั้นสูงจากพื้นอย่างน้อย 15 ซม. (6 นิ้ว) และหมุนสต็อกด้วยหลัก FEFO (หมดอายุก่อนใช้ก่อน)',
        ],
        highlightsEn: [
          'Shelf 1 (Top): Ready-to-eat dishes, washed salad greens, desserts, cooked sauces.',
          'Shelf 2: Raw seafood & whole cuts | Shelf 3: Ground/minced meats | Shelf 4 (Bottom): Raw poultry in drip tray.',
          'Dry Store: Keep shelves at least 15 cm (6 inches) off the floor and rotate via FEFO (First Expired, First Out).',
        ],
        doTh: ['ติดป้ายระบุชื่อวัตถุดิบ วันที่เตรียม และวันหมดอายุบนทุกกล่อง Food Grade', 'เว้นช่องว่างให้ลมเย็นไหลเวียนทั่วตู้แช่'],
        dontTh: ['ห้ามวางเนื้อดิบไว้เหนือผักสดหรืออาหารปรุงสุกเด็ดขาด', 'ห้ามวางกระสอบข้าวหรือลังน้ำตาลติดพื้นโดยตรง'],
        doEn: ['Label every sealed container with item name, prep date, and use-by date', 'Leave airflow gaps between containers so chillers stay under 4°C'],
        dontEn: ['Never store raw meat above fresh produce or cooked food', 'Never place rice sacks or dry ingredients directly on the floor'],
      },
      {
        id: 'ch-3-3',
        durationMin: 15,
        visualId: 'thawing-cooling-timeline',
        badgeTh: 'บทที่ 3.3 • ไทม์ไลน์ละลายน้ำแข็งและลดอุณหภูมิ',
        badgeEn: 'CHAPTER 3.3 • THAWING & COOLING TIMELINE',
        titleTh: 'วิธีละลายน้ำแข็งที่ปลอดภัย 3 วิธี และกฎลดอุณหภูมิ 2 ขั้นตอน',
        titleEn: '3 Safe Thawing Methods & 2-Stage Rapid Cooling Protocol',
        narrationTh:
          'ห้ามวางเนื้อแช่แข็งละลายบนโต๊ะครัวที่อุณหภูมิห้องเด็ดขาด ให้ย้ายลงตู้แช่เย็นล่วงหน้า หรือละลายใต้น้ำเย็นไหลผ่านไม่เกิน 21 องศาเซลเซียส สำหรับอาหารปรุงสุกร้อนจัด ห้ามยกเข้าตู้เย็นทั้งหม้อ แต่ให้แบ่งใส่ถาดตื้นหรือแช่ถังน้ำแข็งเพื่อลดจาก 60 เหลือ 21 องศาภายใน 2 ชั่วโมง และลงต่ำกว่า 4 องศาในอีก 4 ชั่วโมง',
        narrationEn:
          'Never thaw frozen meat on a room-temperature counter. Thaw inside a 0°C–4°C chiller, under cold running water at or below 21°C, or via microwave before immediate cooking. Cool hot cooked foods in shallow pans or ice baths: 60°C to 21°C within 2 hours, then to 4°C or below within 4 more hours.',
        highlightsTh: [
          'ละลายน้ำแข็งปลอดภัย: (1) ในตู้แช่เย็น 0°C–4°C (ดีที่สุด), (2) ใต้น้ำเย็นไหลผ่าน ≤ 21°C ในถุงปิดสนิท, (3) ไมโครเวฟแล้วปรุงทันที',
          'ลดอุณหภูมิอาหารสุก 2 ช่วง: 60°C → 21°C ภายใน 2 ชม. และ 21°C → ≤ 4°C ภายในอีก 4 ชม. (รวมไม่เกิน 6 ชม.)',
          'แบ่งซุปหรือแกงลงถาดตื้น (ลึก ≤ 5 ซม.) หรือคนในอ่างน้ำแข็ง (Ice Bath) ก่อนปิดฝาเก็บในตู้แช่',
        ],
        highlightsEn: [
          'Safe thawing: (1) Chiller at 0°C–4°C (best), (2) Cold running water ≤ 21°C sealed, (3) Microwave with immediate cooking.',
          '2-Stage cooling: 60°C → 21°C within 2 hours, then 21°C → ≤ 4°C within 4 additional hours (6 hours max).',
          'Portion hot soups/curries into shallow pans (≤ 5 cm deep) or stir in an ice-water bath before refrigerating.',
        ],
        doTh: ['วางแผนย้ายเนื้อแช่แข็งลงตู้แช่เย็นล่วงหน้า 1 คืนในถาดรองน้ำ', 'ใช้อ่างน้ำแข็ง (Ice Bath) ช่วยลดอุณหภูมิน้ำซุปหม้อใหญ่ให้เร็วที่สุด'],
        dontTh: ['ห้ามแช่เนื้อในกะละมังน้ำอุ่นหรือวางทิ้งไว้ข้างซิงก์ข้ามคืน', 'ห้ามนำอาหารที่ละลายน้ำแข็งแล้วกลับไปแช่แข็งซ้ำ (Refreeze) โดยไม่ได้ปรุงสุก'],
        doEn: ['Plan ahead and move frozen meats to the bottom chiller shelf overnight', 'Use shallow metal pans or an ice bath to chill large soup batches rapidly'],
        dontEn: ['Never soak frozen meat in warm standing water or leave it out overnight', 'Never refreeze thawed raw meat without cooking it first'],
      },
      {
        id: 'ch-3-4',
        durationMin: 15,
        visualId: 'temp-scenario',
        badgeTh: 'บทที่ 3.4 • กรณีศึกษาหน้างาน',
        badgeEn: 'CHAPTER 3.4 • TEMPERATURE DRILL',
        titleTh: 'กรณีศึกษา: ตู้แช่เย็นอุณหภูมิพุ่ง 9°C และการจัดบุฟเฟต์/เดลิเวอรี',
        titleEn: 'Shift Drill: Chiller Failure at 9°C & Buffet / Delivery Holding',
        narrationTh:
          'หากเปิดร้านแล้วพบว่าตู้แช่เย็นมีอุณหภูมิ 9 องศาเซลเซียส ต้องตรวจสอบเวลาที่เครื่องเริ่มขัดข้องทันที หากไม่ทราบเวลาแน่นอนหรือเกิน 4 ชั่วโมง ต้องคัดแยกทิ้งอาหารเสี่ยงสูงเพื่อความปลอดภัยของลูกค้า รวมถึงการคุมเวลาจัดส่งเดลิเวอรีไม่ให้อาหารค้างใน Danger Zone',
        narrationEn:
          'When opening checks reveal a chiller sitting at 9°C, immediately determine how long it has been above 4°C. If unknown or over 4 hours, discard high-risk foods to protect guests. Apply the same 2-hour discipline to buffets and delivery dispatch.',
        highlightsTh: [
          'หากตู้แช่เกิน 4°C น้อยกว่า 2 ชม.: ย้ายวัตถุดิบไปตู้แช่สำรองทันทีและเรียกช่างซ่อม',
          'หากตู้แช่เกิน 4°C นานกว่า 4 ชม. หรือไม่ทราบเวลา (เช่น ไฟดับกลางคืน): คัดทิ้งเนื้อสัตว์ นม ซีฟู้ด และอาหารปรุงสุก',
          'อาหารบุฟเฟต์: ใช้อุปกรณ์อุ่นร้อนรักษาอุณหภูมิ ≥ 60°C และไม่เทอาหารชุดใหม่ผสมทับอาหารชุดเก่าในถาดเดิม',
        ],
        highlightsEn: [
          'Chiller > 4°C for under 2 hours: relocate high-risk stock to backup refrigeration immediately and call service.',
          'Chiller > 4°C over 4 hours or unknown duration (overnight power cut): discard raw proteins, dairy, and cooked items.',
          'Buffet service: hold hot dishes ≥ 60°C and always replace pans cleanly rather than topping up old food.',
        ],
        doTh: ['ตรวจรับของสดตอนมาส่งด้วยเทอร์โมมิเตอร์ (ของแช่เย็นต้อง ≤ 4°C ของแช่แข็งต้องแข็งสนิท ≤ -18°C)', 'ปฏิเสธการรับสินค้าหากรถขนส่งไม่คุมอุณหภูมิหรือบรรจุภัณฑ์ฉีกขาด'],
        dontTh: ['ห้ามเทอาหารผัดชุดใหม่ทับลงบนถาดบุฟเฟต์ที่ตั้งโชว์มานานแล้ว', 'ห้ามปิดเครื่องทำความเย็นตู้แช่ตอนกลางคืนเพื่อประหยัดค่าไฟ'],
        doEn: ['Verify incoming delivery temperatures on arrival (chilled ≤ 4°C, frozen solid ≤ -18°C)', 'Reject deliveries arriving warm, thawed, or with broken seals'],
        dontEn: ['Never top off an old buffet pan with freshly cooked food', 'Never switch off chillers overnight to save electricity'],
      },
    ],
    knowledgeCheck: {
      questionTh: 'หากต้องเก็บเนื้อไก่ดิบและเค้กพร้อมเสิร์ฟในตู้แช่เย็นเดียวกันชั่วคราว ควรวางอย่างไรจึงจะถูกต้องตามหลักสุขาภิบาลอาหาร?',
      questionEn: 'If raw chicken and ready-to-eat cake must share a chiller temporarily, how must they be arranged?',
      optionsTh: [
        'วางเนื้อไก่ดิบชั้นบนสุดเพื่อให้รับลมเย็นจากช่องเป่าลมมากที่สุด',
        'วางเค้กพร้อมเสิร์ฟชั้นบนสุดในภาชนะปิดสนิท และวางเนื้อไก่ดิบชั้นล่างสุดในถาดรองปิดมิดชิด',
        'วางไว้ชั้นเดียวกันแต่แยกฝั่งซ้ายและขวา',
        'วางเค้กไว้ชั้นล่างสุดเพื่อป้องกันไม่ให้หน้าเค้กแห้ง',
      ],
      optionsEn: [
        'Place raw chicken on the top shelf closest to the cold air vent',
        'Place covered ready-to-eat cake on the top shelf and sealed raw chicken in a drip tray on the bottom shelf',
        'Place both on the same shelf separated left and right',
        'Place the cake on the bottom shelf to keep frosting moist',
      ],
      correctIndex: 1,
    },
  },
  {
    id: 'mod-4-sanitation',
    order: 4,
    durationMin: 60,
    code: 'MODULE 04',
    accent: '#0D6E4E',
    titleTh: 'การทำความสะอาดและฆ่าเชื้อ',
    titleEn: 'Cleaning, Sanitizing & Pest Control',
    summaryTh:
      'ผังระบบอ่างล้างภาชนะ 3 อ่างและผึ่งลมแห้ง แผนผังความเข้มข้นน้ำยาฆ่าเชื้อและการจัดเก็บสารเคมี การจัดการขยะ และระบบปราการ 3 ชั้นป้องกันสัตว์พาหะ (IPM)',
    summaryEn:
      'Interactive 3-compartment sink & air-dry flow, sanitizer ppm test-strip blueprint, safe chemical segregation, waste control, and 3-barrier IPM pest defense.',
    keyMetrics: [
      { value: '60 นาที', valueEn: '60 Min', labelTh: 'เวลาเรียนมาตรฐานบทนี้', labelEn: 'Accredited study time' },
      { value: '50–100 ppm', valueEn: '50–100 ppm', labelTh: 'ความเข้มข้นคลอรีนฆ่าเชื้อภาชนะ', labelEn: 'Chlorine sanitizer target' },
      { value: 'ทุก 4 ชม.', valueEn: 'Every 4 Hrs', labelTh: 'รอบล้างฆ่าเชื้ออุปกรณ์ต่อเนื่อง', labelEn: 'Continuous-use sanitation cycle' },
    ],
    chapters: [
      {
        id: 'ch-4-1',
        durationMin: 15,
        visualId: 'sink-3-compartment',
        badgeTh: 'บทที่ 4.1 • ผังระบบอ่างล้าง 3 อ่าง',
        badgeEn: 'CHAPTER 4.1 • 3-COMPARTMENT SINK FLOW',
        titleTh: 'ความแตกต่างระหว่างล้างทำความสะอาด vs. ฆ่าเชื้อ และขั้นตอน 3 อ่าง',
        titleEn: 'Cleaning vs. Sanitizing & The 5-Step / 3-Sink Flow',
        narrationTh:
          'การทำความสะอาดคือการล้างคราบไขมันและเศษอาหารออก ส่วนการฆ่าเชื้อคือการลดเชื้อโรคด้วยน้ำร้อนหรือน้ำยาคลอรีน 50 ถึง 100 ppm ต้องล้างให้สะอาดก่อนฆ่าเชื้อเสมอเพราะคราบไขมันจะทำลายฤทธิ์น้ำยาฆ่าเชื้อ และหลังฆ่าเชื้อให้คว่ำผึ่งลมจนแห้งสนิท ห้ามใช้ผ้าเช็ดจานเด็ดขาด',
        narrationEn:
          'Cleaning removes visible food soil and grease; sanitizing reduces pathogens using 77°C hot water or 50–100 ppm chlorine. Always wash before sanitizing because grease neutralizes chemical sanitizers, and always air-dry sanitized dishware—never towel dry.',
        highlightsTh: [
          'ลำดับ 5 ขั้นตอน: กวาดเศษอาหาร → อ่าง 1 ล้างน้ำยา → อ่าง 2 ล้างน้ำสะอาด → อ่าง 3 ฆ่าเชื้อ (น้ำร้อน ≥ 77°C 30 วิ หรือคลอรีน 50–100 ppm 1 นาที) → คว่ำผึ่งลมแห้ง',
          'อุปกรณ์สัมผัสอาหารที่ใช้งานต่อเนื่องที่อุณหภูมิห้อง (เขียง มีด เครื่องสไลซ์) ต้องถอดล้างฆ่าเชื้อทุก 4 ชั่วโมง',
          'เปลี่ยนน้ำในอ่างล้างและอ่างฆ่าเชื้อทันทีเมื่อน้ำขุ่น เป็นคราบไขมัน หรือค่าความเข้มข้นน้ำยาตก',
        ],
        highlightsEn: [
          '5-Step Flow: Scrape/Pre-rinse → Sink 1 Detergent Wash → Sink 2 Clean Rinse → Sink 3 Sanitize (≥ 77°C for 30s or 50–100 ppm Chlorine for 60s) → Air Dry.',
          'Continuously used food-contact equipment (boards, knives, slicers) must be cleaned and sanitized every 4 hours.',
          'Refresh wash and sanitizer sink water immediately whenever it becomes cloudy, greasy, or drops below target ppm.',
        ],
        doTh: ['คว่ำจานชามบนตะแกรงสะอาดให้ลมโกรกจนแห้งสนิทก่อนซ้อนเก็บ', 'ตรวจสอบอุณหภูมิน้ำล้างของเครื่องล้างจานอัตโนมัติตามสเปกทุกวัน'],
        dontTh: ['ห้ามใช้ผ้าเช็ดจานเช็ดภาชนะที่เพิ่งฆ่าเชื้อเสร็จแล้ว', 'ห้ามผสมน้ำยาล้างจานเข้ากับน้ำยาคลอรีนในอ่างเดียวกัน'],
        doEn: ['Invert sanitized wares on clean drying racks until 100% air-dried', 'Verify dishmachine final rinse temperatures daily'],
        dontEn: ['Never towel-dry sanitized plates, glasses, or cutlery', 'Never mix detergent and chlorine sanitizer together in one basin'],
      },
      {
        id: 'ch-4-2',
        durationMin: 15,
        visualId: 'chemical-ppm-blueprint',
        badgeTh: 'บทที่ 4.2 • แผนผังสารเคมีและแถบวัด ppm',
        badgeEn: 'CHAPTER 4.2 • CHEMICAL & PPM BLUEPRINT',
        titleTh: 'การตรวจวัดความเข้มข้นน้ำยา (Test Strip) และการจัดเก็บสารเคมีปลอดภัย',
        titleEn: 'Sanitizer PPM Verification & Safe Chemical Storage',
        narrationTh:
          'การผสมน้ำยาฆ่าเชื้อห้ามกะปริมาณด้วยสายตา เพราะหากเจือจางเกินไปจะฆ่าเชื้อไม่ได้ แต่หากเข้มข้นเกินไปจะทิ้งสารพิษตกค้างในอาหาร ควรตรวจด้วยแถบวัดความเข้มข้นทุกครั้ง และเก็บสารเคมีทุกชนิดในตู้แยกเฉพาะที่มีฉลากชัดเจน ห้ามแบ่งใส่ขวดน้ำดื่มเด็ดขาด',
        narrationEn:
          'Never eyeball sanitizer dilution—too weak fails to kill pathogens, too strong leaves toxic chemical residue. Always verify with chemical test strips, store all chemicals in a dedicated labeled zone away from food, and never decant chemicals into beverage bottles.',
        highlightsTh: [
          'คลอรีน (Chlorine): 50 – 100 ppm | ควอตส์ (Quats): 200 ppm ตามฉลากผู้ผลิต — ตรวจเช็กด้วย Test Strip',
          'เก็บสารเคมีในตู้หรือชั้นล่างแยกห่างจากอาหาร บรรจุภัณฑ์ และอุปกรณ์ครัว พร้อมติดฉลากและแฟ้ม SDS',
          'ห้ามถ่ายน้ำยาล้างจานหรือน้ำยาฆ่าเชื้อใส่ขวดน้ำดื่ม ขวดซอส หรือภาชนะบรรจุอาหารทุกชนิด',
        ],
        highlightsEn: [
          'Chlorine target: 50–100 ppm | Quats target: 200 ppm per manufacturer label—verify using test strips.',
          'Store chemicals in a locked or dedicated area separate from food, single-use packaging, and utensils, with SDS sheets on hand.',
          'Never transfer cleaning agents into drinking-water bottles or food containers.',
        ],
        doTh: ['ติดฉลากภาษาไทย/อังกฤษระบุชื่อสารเคมีและอัตราส่วนผสมบนขวดสเปรย์ทุกใบ', 'ล้างมือทันทีหลังจับสารเคมีทำความสะอาด'],
        dontTh: ['ห้ามวางขวดน้ำยาทำความสะอาดไว้บนชั้นเหนือโต๊ะเตรียมอาหาร', 'ห้ามผสมน้ำยาคลอรีนกับน้ำยาล้างห้องน้ำที่มีกรดเพราะจะเกิดก๊าซพิษคลอรีนอันตราย'],
        doEn: ['Clearly label every working spray bottle with chemical name and dilution', 'Wash hands immediately after handling cleaning chemicals'],
        dontEn: ['Never store chemical bottles on shelves above prep counters or food', 'Never mix chlorine bleach with acid cleaners—it releases toxic chlorine gas'],
      },
      {
        id: 'ch-4-3',
        durationMin: 15,
        visualId: 'ipm-3-barriers',
        badgeTh: 'บทที่ 4.3 • ปราการ 3 ชั้นป้องกันสัตว์พาหะ',
        badgeEn: 'CHAPTER 4.3 • 3-BARRIER IPM DEFENSE',
        titleTh: 'การจัดการขยะ บ่อดักไขมัน และระบบควบคุมสัตว์พาหะ (IPM)',
        titleEn: 'Waste Control, Grease Traps & 3-Barrier IPM Pest Defense',
        narrationTh:
          'หนู แมลงสาบ และแมลงวันต้องการเพียง 3 สิ่งคือ ทางเข้า ที่หลบซ่อน และอาหาร ระบบปราการ 3 ชั้นของ IPM จึงเน้นปิดซีลใต้ประตูและฝาท่อ ย้ายของออกจากลังกระดาษลูกฟูกทันทีหลังรับของ ใช้ถังขยะฝาปิดแบบเท้าเหยียบ และล้างบ่อดักไขมันอย่างสม่ำเสมอ',
        narrationEn:
          'Rodents, cockroaches, and flies depend on entry, shelter, and food. The 3-Barrier IPM defense seals under-door gaps and drains, removes corrugated cardboard boxes from kitchen zones, enforces foot-pedal covered bins, and keeps grease traps clean.',
        highlightsTh: [
          'ปราการที่ 1 (ปิดทางเข้า): ซีลยางใต้ประตู (Door Sweep), ม่านอากาศ/มุ้งลวด, ฝาท่อระบายน้ำกันแมลง',
          'ปราการที่ 2 (ตัดที่หลบซ่อน): ห้ามเก็บลังกระดาษลูกฟูกในครัว (แหล่งไข่แมลงสาบ) ให้ถ่ายวัตถุดิบลงกล่องพลาสติกมีฝาปิด',
          'ปราการที่ 3 (ตัดแหล่งอาหาร): ถังขยะเท้าเหยียบมีฝาปิด ทิ้งเมื่อเต็ม 3/4 ล้างถังและบ่อดักไขมันทุกสิ้นวัน',
        ],
        highlightsEn: [
          'Barrier 1 (Deny Entry): Door sweeps, air curtains/screens, and tight insect-proof floor drain grates.',
          'Barrier 2 (Deny Shelter): Remove cardboard boxes from kitchen zones immediately; decant goods into sealed plastic bins.',
          'Barrier 3 (Deny Food): Foot-pedal covered bins emptied at 3/4 full; wash bins and clean grease traps daily.',
        ],
        doTh: ['ทำตาราง Master Cleaning Schedule แบ่งรอบทำความสะอาดรายวัน รายสัปดาห์ และรายเดือน', 'ว่าจ้างบริษัทกำจัดแมลงที่ได้รับอนุญาตตรวจสอบและวางกับดักนอกพื้นที่อาหารอย่างสม่ำเสมอ'],
        dontTh: ['ห้ามฉีดสเปรย์กำจัดแมลงใกล้บริเวณที่มีอาหารหรืออุปกรณ์ครัวเปิดวางอยู่', 'ห้ามเปิดประตูหลังร้านค้างไว้ขณะเตรียมอาหาร'],
        doEn: ['Maintain a Master Cleaning Schedule assigning daily, weekly, and monthly tasks', 'Partner with a licensed pest-control operator for scheduled perimeter monitoring'],
        dontEn: ['Never spray retail insecticides near exposed food or clean cookware', 'Never prop back delivery doors open during prep or service'],
      },
      {
        id: 'ch-4-4',
        durationMin: 15,
        visualId: 'sanitation-scenario',
        badgeTh: 'บทที่ 4.4 • เช็กลิสต์ปิดร้านและการตรวจสุขาภิบาล',
        badgeEn: 'CHAPTER 4.4 • CLOSING SANITATION AUDIT',
        titleTh: 'เช็กลิสต์ปิดครัวมาตรฐาน และการรับมือเมื่อพบสัตว์พาหะ',
        titleEn: 'Closing Sanitation Verification & Pest Sighting Escalation',
        narrationTh:
          'การปิดครัวที่ดีไม่ใช่แค่กวาดพื้น แต่ต้องเก็บอาหารปิดฝาติดฉลาก ล้างฆ่าเชื้อโต๊ะเตรียม เขียง มีด อ่างล้าง ล้างถังขยะและรางระบายน้ำ และหากพบสัญญาณสัตว์พาหะ เช่น มูลหนูหรือแมลงสาบ ต้องกักกันพื้นที่ ตรวจสอบวัตถุดิบที่อาจปนเปื้อน และแจ้งผู้จัดการทันที',
        narrationEn:
          'A disciplined kitchen close covers labeling and sealing all foods, sanitizing prep surfaces and cutting boards, emptying and washing bins and drains, and escalating any pest sightings immediately to isolate affected goods and call licensed service.',
        highlightsTh: [
          'เช็กลิสต์ปิดครัว: อาหารทุกชนิดปิดฝาติดวันที่ → โต๊ะ/เขียง/มีดล้างและฆ่าเชื้อ → ถังขยะล้างคว่ำ → พื้นและท่อสะอาดแห้ง',
          'เมื่อพบมูลหนู/รอยกัดแทะ: กักกันและทิ้งบรรจุภัณฑ์ที่ถูกกัดแทะ → แจ้งผู้จัดการทันที → ล้างฆ่าเชื้อพื้นที่และเรียกบริษัทกำจัดแมลง',
        ],
        highlightsEn: [
          'Closing check: all food covered & dated → boards/knives/counters sanitized → bins washed & inverted → floors & drains clean and dry.',
          'Pest sighting response: isolate and discard any gnawed/contaminated packages → report to manager immediately → deep-sanitize and call PCO.',
        ],
        doTh: ['ตรวจสอบแถบวัดความเข้มข้นน้ำยาฆ่าเชื้อและบันทึกผลก่อนเริ่มทำความสะอาดใหญ่', 'เก็บไม้กวาดและไม้ถูพื้นแขวนให้แห้งในโซนทำความสะอาดแยกจากโซนอาหาร'],
        dontTh: ['ห้ามซ่อนหรือปัดทิ้งร่องรอยมูลหนูโดยไม่รายงานผู้จัดการร้าน', 'ห้ามล้างไม้ถูพื้นในอ่างล้างผักหรืออ่างล้างมือเด็ดขาด'],
        doEn: ['Verify sanitizer ppm before deep-cleaning counters and equipment', 'Hang brooms and mops to dry in a dedicated janitorial area away from food'],
        dontEn: ['Never sweep away rodent droppings quietly without reporting to management', 'Never rinse floor mops inside produce prep sinks or handwashing sinks'],
      },
    ],
    knowledgeCheck: {
      questionTh: 'หลังจากแช่ภาชนะในอ่างน้ำยาฆ่าเชื้อเรียบร้อยแล้ว วิธีทำให้ภาชนะแห้งที่ถูกต้องตามมาตรฐานสุขาภิบาลคือข้อใด?',
      questionEn: 'After immersing dishes in the sanitizing sink, what is the proper hygienic drying method?',
      optionsTh: [
        'ใช้ผ้าเช็ดจานเช็ดให้แห้งทันทีเพื่อไม่ให้เกิดคราบน้ำ',
        'วางคว่ำบนตะแกรงสะอาดและผึ่งลมให้แห้งสนิทเอง (Air Dry)',
        'ใช้กระดาษหนังสือพิมพ์ซับน้ำออก',
        'นำจานที่ยังเปียกมาซ้อนกันทันทีเพื่อประหยัดพื้นที่',
      ],
      optionsEn: [
        'Wipe dry immediately with a kitchen towel to avoid water spots',
        'Invert on a clean rack and air-dry completely',
        'Blot dry with newspaper',
        'Stack wet dishes tightly right away to save shelf space',
      ],
      correctIndex: 1,
    },
  },
  {
    id: 'mod-5-shelf-life',
    order: 5,
    durationMin: 60,
    code: 'MODULE 05',
    accent: '#B54708',
    titleTh: 'อายุการเก็บรักษาอาหาร',
    titleEn: 'Product Shelf Life & Date Control',
    summaryTh:
      'อ่านฉลาก "ควรบริโภคก่อน" กับ "หมดอายุ" ให้ถูก นับอายุใหม่เมื่อเปิดบรรจุภัณฑ์ ติดป้ายวันที่ของที่ทำเองในครัวตามกฎ 7 วัน และฝึกเช็กตู้เย็นเช้าวันจันทร์ว่าอะไรใช้ต่อได้ อะไรต้องทิ้ง',
    summaryEn:
      'Read "best before" and "use by" correctly, restart the clock once a pack is opened, date-label everything made in-house under the 7-day rule, and practise a Monday-morning chiller check.',
    keyMetrics: [
      { value: '60 นาที', valueEn: '60 Min', labelTh: 'เวลาเรียนมาตรฐานบทนี้', labelEn: 'Accredited study time' },
      { value: '7 วัน', valueEn: '7 Days', labelTh: 'อายุสูงสุดของอาหารพร้อมทานที่ทำเอง (≤ 4°C)', labelEn: 'Max for in-house ready-to-eat food (≤ 4°C)' },
      { value: 'ไม่มีป้าย = ทิ้ง', valueEn: 'No label = bin', labelTh: 'กล่องที่ไม่รู้วันทำ ห้ามใช้', labelEn: 'Undated containers are never used' },
    ],
    chapters: [
      {
        id: 'ch-5-1',
        durationMin: 15,
        visualId: 'date-label-reader',
        badgeTh: 'บทที่ 5.1 • อ่านฉลากวันที่',
        badgeEn: 'CHAPTER 5.1 • READING DATE LABELS',
        titleTh: 'วันผลิต ควรบริโภคก่อน และวันหมดอายุ ต่างกันอย่างไร',
        titleEn: 'Manufacture Date, Best Before and Use By: What Each One Means',
        narrationTh:
          'ฉลากอาหารมีวันที่ได้หลายแบบ และแต่ละแบบบอกคนละเรื่อง วันผลิตบอกแค่ว่าทำเมื่อไร "ควรบริโภคก่อน" เป็นเรื่องคุณภาพ คือรสชาติ กลิ่น และความกรอบจะดีที่สุดถึงวันนั้น ส่วน "หมดอายุ" เป็นเรื่องความปลอดภัย เลยวันนี้แล้วต้องทิ้ง แม้หน้าตาและกลิ่นยังปกติ เพราะเชื้อที่ทำให้อาหารเป็นพิษส่วนใหญ่ไม่ทำให้อาหารเปลี่ยนกลิ่นหรือรส ในร้านอาหาร เราไม่เสิร์ฟของที่เลยวันใดวันหนึ่งให้ลูกค้าทั้งสองแบบ',
        narrationEn:
          'Food labels carry several dates and each one means something different. The manufacture date only tells you when it was made. "Best before" is about quality: taste, smell and texture are at their best until that day. "Use by" or "EXP" is about safety: after that date the product goes in the bin, even if it looks and smells fine, because most food-poisoning bacteria do not change how food smells or tastes. In a restaurant we serve nothing past either date.',
        highlightsTh: [
          'MFG / ผลิต = วันที่ผลิต | BBE / ควรบริโภคก่อน = คุณภาพดีที่สุดถึงวันนี้ | EXP / หมดอายุ = ใช้ได้ถึงวันนี้เท่านั้น',
          'ดมกลิ่นหรือชิมไม่ใช่วิธีตรวจ เชื้ออย่าง Salmonella และ Listeria ไม่ทำให้อาหารบูดหรือเหม็น และ Listeria โตได้แม้ในตู้เย็น',
          'อ่านรูปแบบวันที่ให้ถูก ของไทยมักใช้ปี พ.ศ. (70 = 2570) สินค้าจากสหรัฐฯ เขียนเดือนก่อนวัน (04/05 = 5 เม.ย.) ญี่ปุ่นเขียนปี.เดือน.วัน',
        ],
        highlightsEn: [
          'MFG = date made | BBE / Best before = best quality until this date | EXP / Use by = use up to this date only.',
          'Smelling or tasting is not a test. Salmonella and Listeria do not make food smell off, and Listeria keeps growing inside the chiller.',
          'Read the date format: Thai packs often use the Buddhist year (70 = 2027), US packs put the month first (04/05 = 5 April), Japanese packs use year.month.day.',
        ],
        doTh: ['ตรวจวันหมดอายุทุกครั้งตอนรับของ และไม่รับสินค้าที่เหลืออายุสั้นกว่าที่ร้านกำหนด', 'ถามหัวหน้าหรือผู้ขายทันทีเมื่ออ่านรูปแบบวันที่บนฉลากนำเข้าไม่ออก'],
        dontTh: ['ห้ามใช้ของที่เลยวันหมดอายุ แม้จะเลยมาเพียงวันเดียวและยังดูปกติ', 'ห้ามแกะหรือเขียนทับฉลากวันที่เดิมของผู้ผลิต'],
        doEn: ['Check use-by dates at every delivery and refuse stock with less life left than the house minimum', 'Ask a supervisor or the supplier whenever an imported date format is unclear'],
        dontEn: ['Never use anything past its use-by date, even by a single day', 'Never peel off or write over the manufacturer\'s date label'],
      },
      {
        id: 'ch-5-2',
        durationMin: 15,
        visualId: 'opened-pack-clock',
        badgeTh: 'บทที่ 5.2 • เปิดแล้วนับใหม่',
        badgeEn: 'CHAPTER 5.2 • OPENED-PACK CLOCK',
        titleTh: 'เปิดแล้วนับใหม่: อายุหลังเปิดบรรจุภัณฑ์และหลังละลายน้ำแข็ง',
        titleEn: 'Once Opened, the Clock Restarts: After-Opening and After-Thawing Life',
        narrationTh:
          'วันหมดอายุบนกล่องใช้ได้เฉพาะตอนที่ยังไม่เปิดและเก็บตามที่ฉลากบอกเท่านั้น พอเปิดแล้ว อากาศและมือของเราพาเชื้อเข้าไป อายุจึงสั้นลงทันที ให้ดูคำว่า "หลังเปิดใช้ภายใน" บนฉลาก เขียนวันที่เปิดลงบนบรรจุภัณฑ์ แล้วใช้วันที่มาถึงก่อนเสมอ ระหว่างวันหลังเปิดกับวันหมดอายุที่พิมพ์ไว้ ของกระป๋องที่เปิดแล้วต้องถ่ายใส่กล่องฟู้ดเกรดมีฝา ส่วนเนื้อที่ละลายน้ำแข็งแล้วไม่ใช่ของสดวันแรก ต้องติดป้ายวันที่ละลายและใช้ให้หมดภายในเวลาที่ร้านกำหนด',
        narrationEn:
          'The printed date only holds while the pack is sealed and stored as the label says. Once opened, air and hands bring bacteria in and the life gets shorter straight away. Look for "use within X days after opening", write the opening date on the pack, and always use whichever date comes first: the after-opening date or the printed one. Opened cans go into lidded food-grade containers. Thawed meat is not day-one fresh: label the thaw date and use it within the house limit.',
        highlightsTh: [
          'วันที่มาถึงก่อนชนะเสมอ เช่น มายองเนสเปิดวันที่ 1 ฉลากบอกหลังเปิดใช้ภายใน 30 วัน แต่พิมพ์ว่าหมดอายุวันที่ 20 ต้องใช้ให้หมดภายในวันที่ 20',
          'ของกระป๋องที่เปิดแล้ว (ปลากระป๋อง สับปะรด ข้าวโพด กะทิ) ถ่ายใส่กล่องฟู้ดเกรดมีฝา ติดป้าย และแช่เย็นทันที ห้ามเก็บไว้ในกระป๋องเดิม',
          'เนื้อที่ละลายในตู้เย็นแล้ว ไก่ เนื้อบด และอาหารทะเล ใช้ภายใน 1–2 วัน เนื้อหมูและเนื้อวัวชิ้นใหญ่ภายใน 3–5 วัน และห้ามแช่แข็งซ้ำโดยไม่ปรุงสุก',
        ],
        highlightsEn: [
          'The earlier date always wins: mayonnaise opened on the 1st with "use within 30 days" but printed EXP on the 20th must be finished by the 20th.',
          'Opened cans (tuna, pineapple, corn, coconut milk) go into a lidded food-grade container, labelled and chilled at once. Never store food in an opened can.',
          'Meat thawed in the chiller: poultry, mince and seafood within 1–2 days, whole cuts of pork and beef within 3–5 days. Never refreeze raw thawed meat.',
        ],
        doTh: ['เขียนวันที่เปิดด้วยปากกาเคมีบนขวดซอส นม และกะทิกล่องทันทีที่เปิด', 'อ่านคำว่า "เก็บในตู้เย็นหลังเปิด" ให้ครบ ซอสหลายชนิดเก็บนอกตู้ได้ก่อนเปิดเท่านั้น'],
        dontTh: ['ห้ามเทของใหม่เติมลงในขวดหรือกล่องที่ยังมีของเก่าค้างอยู่', 'ห้ามนับอายุจากวันหมดอายุบนกล่อง เมื่อเปิดใช้ไปแล้ว'],
        doEn: ['Write the opening date in marker on sauces, milk and coconut-milk cartons the moment you open them', 'Read "refrigerate after opening" in full: many sauces are shelf-stable only until opened'],
        dontEn: ['Never top up a bottle or tub that still has old product in it', 'Never go by the printed date once the pack has been opened'],
      },
      {
        id: 'ch-5-3',
        durationMin: 15,
        visualId: 'in-house-date-label',
        badgeTh: 'บทที่ 5.3 • ป้ายวันที่และกฎ 7 วัน',
        badgeEn: 'CHAPTER 5.3 • DATE LABELS & 7-DAY RULE',
        titleTh: 'ป้ายวันที่ของที่ทำเองในครัว และกฎ 7 วัน',
        titleEn: 'Date-Labelling In-House Prep & the 7-Day Rule',
        narrationTh:
          'ทุกอย่างที่ครัวทำเอง ทั้งน้ำซุป ซอส น้ำจิ้ม ผักหั่น และอาหารที่ปรุงไว้ล่วงหน้า ต้องมีป้าย 4 อย่าง คือ ชื่อ วันและเวลาที่ทำ วันที่ใช้ได้ถึง และชื่อคนทำ อาหารพร้อมทานที่เสียง่ายซึ่งเก็บที่ไม่เกิน 4 องศาเซลเซียส เก็บได้นานที่สุด 7 วัน โดยนับวันที่ทำเป็นวันที่ 1 ทำวันจันทร์ต้องหมดภายในวันอาทิตย์ ร้านกำหนดให้สั้นกว่านี้ได้แต่ห้ามยาวกว่า ถ้านำของหลายอย่างมาผสมกัน ให้นับจากวัตถุดิบที่เก่าที่สุด',
        narrationEn:
          'Everything the kitchen makes itself, from stocks, sauces and dips to cut vegetables and cooked prep, needs a label with four things: the item name, the date and time it was made, the use-by date, and who made it. Ready-to-eat, high-risk food held at 4°C or below keeps for 7 days at most, counting the day it was made as day 1: made Monday, gone by the end of Sunday. A house standard can be shorter, never longer. When you combine items, the date comes from the oldest ingredient.',
        highlightsTh: [
          'ป้าย 4 ช่อง: ชื่อ | ทำวันที่ + เวลา | ใช้ได้ถึง | ผู้ทำ เขียนด้วยลายมืออ่านง่ายหรือใช้สติกเกอร์สีประจำวัน',
          'กฎ 7 วัน: อาหารพร้อมทานที่ทำเองและเก็บ ≤ 4°C นับวันทำเป็นวันที่ 1 ทำวันจันทร์ ทิ้งเมื่อจบวันอาทิตย์',
          'ของผสม เช่น น้ำจิ้มที่ใช้น้ำซุปเมื่อวันเสาร์ทำวันจันทร์ ต้องนับจากวันเสาร์ ซึ่งเป็นวัตถุดิบที่เก่าที่สุด',
        ],
        highlightsEn: [
          '4-field label: Item | Made on + time | Use by | Made by. Clear handwriting or a coloured day-dot sticker.',
          '7-day rule: in-house ready-to-eat food held ≤ 4°C counts the prep day as day 1. Made Monday, discarded at the end of Sunday.',
          'Combined items take the oldest date: a dip made Monday from Saturday\'s stock is dated from Saturday.',
        ],
        doTh: ['ติดป้ายทันทีที่ใส่กล่อง ก่อนนำเข้าตู้แช่ ไม่ใช่ตอนท้ายกะ', 'ติดตารางอายุมาตรฐานของร้านไว้ที่ประตูตู้แช่ให้ทุกคนเห็นตรงกัน'],
        dontTh: ['ห้ามติดป้ายใหม่ทับป้ายเก่าเพื่อยืดอายุ', 'ห้ามเติมของที่ทำใหม่ลงในกล่องเก่า ให้ใช้กล่องสะอาดใบใหม่พร้อมป้ายใหม่'],
        doEn: ['Label as soon as food goes into the container, before it enters the chiller, not at the end of the shift', 'Post the house shelf-life chart on the chiller door so everyone works from the same numbers'],
        dontEn: ['Never stick a new label over an old one to stretch the date', 'Never add fresh batches to an old container: use a clean container with a new label'],
      },
      {
        id: 'ch-5-4',
        durationMin: 15,
        visualId: 'shelf-life-drill',
        badgeTh: 'บทที่ 5.4 • กรณีศึกษาหน้างาน',
        badgeEn: 'CHAPTER 5.4 • CHILLER CHECK DRILL',
        titleTh: 'กรณีศึกษา: เช็กตู้แช่เช้าวันจันทร์ อะไรใช้ต่อ อะไรต้องทิ้ง',
        titleEn: 'Shift Drill: Monday-Morning Chiller Check, Keep or Bin?',
        narrationTh:
          'เช้าวันจันทร์ก่อนเปิดร้าน คุณได้รับมอบหมายให้เช็กตู้แช่ทีละกล่อง เจอกล่องซอสไม่มีป้าย แกงที่ทำไว้ตั้งแต่วันศุกร์ และโยเกิร์ตที่เลยวันควรบริโภคก่อนมาหนึ่งวัน บทนี้ฝึกให้ตัดสินใจตามป้ายและตามตาราง ไม่ใช่ตามกลิ่น และจำไว้ว่าการต้มซ้ำไม่ได้ทำให้ของที่หมดอายุกลับมาปลอดภัย เพราะเชื้อบางชนิดสร้างสารพิษที่ความร้อนทำลายไม่ได้',
        narrationEn:
          'Monday, before opening, you are asked to check the chiller box by box. You find an unlabelled sauce, a curry made on Friday, and a yoghurt one day past its best-before date. This drill trains you to decide by the label and the chart, not by smell, and to remember that reboiling never makes out-of-date food safe: some bacteria leave toxins that heat cannot destroy.',
        highlightsTh: [
          'ไม่มีป้ายหรือป้ายอ่านไม่ออก = ไม่รู้ว่าทำเมื่อไร = ทิ้ง ไม่ว่าจะดูใหม่แค่ไหน',
          'การต้มหรืออุ่นซ้ำไม่ช่วย สารพิษจาก Staphylococcus aureus และ Bacillus cereus (เชื้อในข้าวสุกค้าง) ทนความร้อนได้',
          'ไม่แน่ใจ ให้ทิ้ง แล้วจดลงบันทึกของเสียพร้อมเหตุผล เพื่อให้หัวหน้าปรับปริมาณการเตรียมของรอบถัดไป',
        ],
        highlightsEn: [
          'No label or an unreadable label means nobody knows when it was made, so it goes in the bin however fresh it looks.',
          'Reboiling does not help: toxins from Staphylococcus aureus and Bacillus cereus (the cooked-rice bacterium) survive heat.',
          'When in doubt, throw it out, then log the item and the reason so the supervisor can adjust the next prep quantity.',
        ],
        doTh: ['เช็กป้ายวันที่ทุกกล่องก่อนเปิดร้านทุกวัน และย้ายของที่ใกล้ถึงวันมาไว้ด้านหน้า', 'แจ้งหัวหน้าเมื่อพบของต้องทิ้งซ้ำ ๆ เพราะแปลว่าร้านเตรียมของมากเกินไป'],
        dontTh: ['ห้ามตัดสินว่าของยังใช้ได้จากการดมกลิ่นหรือชิม', 'ห้ามนำของที่เลยกำหนดไปทำอาหารพนักงานหรือแจกต่อ'],
        doEn: ['Check every label before opening each day and move items closest to their date to the front', 'Tell the supervisor when the same item keeps getting binned: it means prep quantities are too high'],
        dontEn: ['Never decide something is still good by smelling or tasting it', 'Never turn out-of-date food into staff meals or give it away'],
      },
    ],
    knowledgeCheck: {
      questionTh: 'ครัวทำน้ำจิ้มซีฟู้ดวันจันทร์ โดยใช้น้ำซุปกระดูกที่ต้มเก็บไว้ตั้งแต่วันเสาร์ ป้าย "ใช้ได้ถึง" ของน้ำจิ้มต้องนับจากวันใด?',
      questionEn: 'On Monday the kitchen makes a seafood dip using bone stock that was made on Saturday. Which day does the dip\'s use-by date count from?',
      optionsTh: [
        'วันจันทร์ ซึ่งเป็นวันที่ทำน้ำจิ้ม',
        'วันเสาร์ ตามวัตถุดิบที่เก่าที่สุดในสูตร',
        'วันหมดอายุของขวดน้ำปลาที่ใช้ผสม',
        'ไม่ต้องติดป้าย เพราะน้ำจิ้มขายหมดภายในวันเดียว',
      ],
      optionsEn: [
        'Monday, the day the dip was made',
        'Saturday, from the oldest ingredient in the recipe',
        'The expiry date on the fish-sauce bottle used in it',
        'No label is needed because the dip sells out the same day',
      ],
      correctIndex: 1,
    },
  },
];

export function getPublicCurriculum() {
  return {
    course: COURSE_METADATA,
    modules: CURRICULUM_MODULES.map((m) => ({
      id: m.id,
      order: m.order,
      durationMin: m.durationMin,
      code: m.code,
      accent: m.accent,
      titleTh: m.titleTh,
      titleEn: m.titleEn,
      summaryTh: m.summaryTh,
      summaryEn: m.summaryEn,
      keyMetrics: m.keyMetrics,
      chapters: m.chapters,
      knowledgeCheck: {
        questionTh: m.knowledgeCheck.questionTh,
        questionEn: m.knowledgeCheck.questionEn,
        optionsTh: m.knowledgeCheck.optionsTh,
        optionsEn: m.knowledgeCheck.optionsEn,
        // correctIndex is intentionally withheld from client payloads
      },
    })),
  };
}
