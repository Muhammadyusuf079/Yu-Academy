export interface IeltsGameMeta {
  id: string;
  title: string;
  subtitle: string;
  howToPlay: string;
  isPro?: boolean;
  badge: 'BEPUL' | '• Jonli' | 'C1-C2' | 'PRO';
  leftBadge?: string;
  emoji: string;
  accentEmoji: string;
  gradient: string;
  bgCss: string;
  mechanic:
    | 'tug_of_war'
    | 'wheel'
    | 'memory'
    | 'race'
    | 'live_blitz'
    | 'anagram'
    | 'which_stronger'
    | 'mystery_box'
    | 'word_search'
    | 'flash_card'
    | 'fishing'
    | 'basket'
    | 'caravan'
    | 'marathon'
    | 'turbo_race'
    | 'gravity'
    | 'crossword'
    | 'collocations'
    | 'hedging_audit'
    | 'data_trends';
}

export const IELTS_GAMES_CATALOG: IeltsGameMeta[] = [
  {
    id: 'tug_of_war',
    title: 'Examiner Synonym Duel',
    subtitle: 'Band 8.5–9.0 akademik sinonim va mantiq balansi',
    howToPlay:
      "Cambridge Examiner AI bilan akademik duel! Har bir to'g'ri C1–C2 javobingiz sizning reyting ustunligingizni +20% ga oshiradi, xato esa -15% ga tushiradi. 100% ustunlikka yeting!",
    badge: 'BEPUL',
    leftBadge: 'DUEL C1–C2',
    emoji: '⚖️',
    accentEmoji: '🎓',
    gradient: 'from-slate-800 to-blue-900',
    bgCss: 'linear-gradient(135deg, #1E3A8A 0%, #0F172A 100%)',
    mechanic: 'tug_of_war',
  },
  {
    id: 'wheel',
    title: 'Random Band 9 Audit',
    subtitle: '6 ta Cambridge ko‘nikma bo‘yicha tasodifiy sinov',
    howToPlay:
      "Tasodifiy sektor generatorini ishga tushiring! Tanlangan domenga qarab Reading TFNG, Listening tuzoq yoki Band 9 Grammatika savoli va 2x XP bonusi tushadi.",
    badge: 'BEPUL',
    leftBadge: 'MATRIX',
    emoji: '🧭',
    accentEmoji: '✨',
    gradient: 'from-slate-800 to-rose-900',
    bgCss: 'linear-gradient(135deg, #881337 0%, #0F172A 100%)',
    mechanic: 'wheel',
  },
  {
    id: 'memory',
    title: 'C2 Lexical Matrix',
    subtitle: 'Akademik so‘z va Band 9 sinonim juftliklari',
    howToPlay:
      "12 ta karta orasidan C2 akademik atama va uning rasmiy Cambridge sinonimini (masalan: UBIQUITOUS ↔ Omnipresent) minimal urinishda bog'lang.",
    badge: 'BEPUL',
    leftBadge: 'VOCAB C2',
    emoji: '💠',
    accentEmoji: '📘',
    gradient: 'from-slate-800 to-amber-900',
    bgCss: 'linear-gradient(135deg, #78350F 0%, #0F172A 100%)',
    mechanic: 'memory',
  },
  {
    id: 'race',
    title: 'Inversion Syntax Sprint',
    subtitle: '60 soniyalik C2 grammatika va inversiya sinovi',
    howToPlay:
      "60 soniyalik akademik vaqt sinovi! Ketma-ket 5 ta C2 inversiya va murakkab sintaksis savoliga xatosiz javob berib bosqichni yakunlang.",
    badge: 'BEPUL',
    leftBadge: '60S SYNTAX',
    emoji: '⏱️',
    accentEmoji: '⚡',
    gradient: 'from-slate-800 to-emerald-900',
    bgCss: 'linear-gradient(135deg, #064E3B 0%, #0F172A 100%)',
    mechanic: 'race',
  },
  {
    id: 'anagram',
    title: 'Root & Spelling Lab',
    subtitle: 'Izoh asosida C2 akademik so‘zni konstruksiya qilish',
    howToPlay:
      "Berilgan C2 akademik ta'rif va sinonim yordamida aralashgan harflardan to'g'ri orfografik IELTS terminini yig'ing.",
    badge: 'BEPUL',
    leftBadge: 'ORTHOGRAPHY',
    emoji: '🧬',
    accentEmoji: '🔬',
    gradient: 'from-teal-900 to-slate-900',
    bgCss: 'linear-gradient(135deg, #134E4A 0%, #0F172A 100%)',
    mechanic: 'anagram',
  },
  {
    id: 'which_stronger',
    title: 'Band 6.5 vs 9.0 Calibrator',
    subtitle: 'Writing Task 2 akademik uslub va registr tahlili',
    howToPlay:
      "Ikkita variantdan qay biri Cambridge Examiner mezonlari bo'yicha haqiqiy Band 8.5–9.0 akademik uslubda yozilganini aniqlang.",
    badge: 'BEPUL',
    leftBadge: 'WRITING AUDIT',
    emoji: '📊',
    accentEmoji: '🏆',
    gradient: 'from-indigo-900 to-blue-950',
    bgCss: 'linear-gradient(135deg, #1E40AF 0%, #0F172A 100%)',
    mechanic: 'which_stronger',
  },
  {
    id: 'mystery_box',
    title: 'Distractor Trap Vault',
    subtitle: 'Listening va Reading imtihon tuzoqlarini fosh etish',
    howToPlay:
      "6 ta yopiq Cambridge imtihon keysidan birini oching. Har bir keyfda yashiringan Reading/Listening distraktor tuzog'ini yechib +110 XP oling!",
    badge: 'BEPUL',
    leftBadge: 'EXAM TRAPS',
    emoji: '🗂️',
    accentEmoji: '🔎',
    gradient: 'from-sky-900 to-slate-900',
    bgCss: 'linear-gradient(135deg, #0C4A6E 0%, #0F172A 100%)',
    mechanic: 'mystery_box',
  },
  {
    id: 'word_search',
    title: 'Lexicon Scan 8×8',
    subtitle: 'Matritsadan izoh bo‘yicha C2 termin skanerlash',
    howToPlay:
      "O'ng tomondagi akademik izohlarni o'qing va 8×8 harflar matritsasidan yashiringan 6 ta C2 atamani skanerlab belgilang.",
    badge: 'BEPUL',
    leftBadge: 'SCANNING',
    emoji: '🔎',
    accentEmoji: '📝',
    gradient: 'from-emerald-900 to-slate-950',
    bgCss: 'linear-gradient(135deg, #065F46 0%, #0F172A 100%)',
    mechanic: 'word_search',
  },
  {
    id: 'flash_card',
    title: 'TFNG Claim Verifier',
    subtitle: 'True / False / Not Given tezis tekshiruvi',
    howToPlay:
      "Tezkor Academic Reading TFNG va grammatik da'volarni ketma-ket baholang, aniqlik seriyangizni oshiring.",
    badge: '• Jonli',
    leftBadge: 'READING TFNG',
    emoji: '📑',
    accentEmoji: '🎯',
    gradient: 'from-purple-900 to-slate-950',
    bgCss: 'linear-gradient(135deg, #4C1D95 0%, #0F172A 100%)',
    mechanic: 'flash_card',
  },
  {
    id: 'fishing',
    title: 'C2 Precision Targeter',
    subtitle: 'Kontekstga aniq C1–C2 akademik sinonim tanlash',
    howToPlay:
      "Ko'rsatilgan C2 ilmiy atamaning ma'no va registr jihatidan eng aniq Cambridge sinonimini tanlang.",
    badge: 'BEPUL',
    leftBadge: 'PRECISION',
    emoji: '🎯',
    accentEmoji: '📘',
    gradient: 'from-cyan-900 to-slate-950',
    bgCss: 'linear-gradient(135deg, #155E75 0%, #0F172A 100%)',
    mechanic: 'fishing',
  },
  {
    id: 'basket',
    title: 'Discourse Classifier',
    subtitle: 'Linking words & Hedging funksional tasnifi',
    howToPlay:
      "Berilgan akademik bog'lovchi yoki modal iborani funksiyasiga ko'ra (Ziddiyat, Sabab, Hedging yoki Kuchaytirish) to'g'ri toifaga ajrating.",
    badge: 'BEPUL',
    leftBadge: 'COHESION',
    emoji: '🔗',
    accentEmoji: '📚',
    gradient: 'from-amber-900 to-slate-950',
    bgCss: 'linear-gradient(135deg, #7C2D12 0%, #0F172A 100%)',
    mechanic: 'basket',
  },
  {
    id: 'caravan',
    title: 'Essay Coherence Sequencer',
    subtitle: 'Band 9 Task 2 paragraf mantiqiy zanjirini tuzish',
    howToPlay:
      "PRO Coherence Lab: Aralashib ketgan 4 ta akademik gapni Band 9 Writing Task 2 mantiqiy ketma-ketligida (1 → 2 → 3 → 4) joylashtiring.",
    isPro: true,
    badge: 'PRO',
    leftBadge: 'BAND 9',
    emoji: '📜',
    accentEmoji: '🏛️',
    gradient: 'from-rose-900 to-slate-950',
    bgCss: 'linear-gradient(135deg, #7F1D1D 0%, #0F172A 100%)',
    mechanic: 'caravan',
  },
  {
    id: 'live_blitz',
    title: 'Cambridge Live Sprint',
    subtitle: 'Cambridge 19 jonli vaqt bosimi trenajyori',
    howToPlay:
      "PRO Jonli Arena: Vaqt bosimi ostida ketma-ket Band 9 savollarini yeching! Har bir uzluksiz to'g'ri seriya +200 XP gacha natija beradi.",
    isPro: true,
    badge: 'PRO',
    leftBadge: '• Jonli',
    emoji: '📡',
    accentEmoji: '🎯',
    gradient: 'from-indigo-900 to-slate-950',
    bgCss: 'linear-gradient(135deg, #312E81 0%, #0F172A 100%)',
    mechanic: 'live_blitz',
  },
  {
    id: 'marathon',
    title: '4-Skill IELTS Decathlon',
    subtitle: 'Reading, Listening & Syntax kompleks 60s marafoni',
    howToPlay:
      "60 soniya ichida 5 ta aralash Reading, Listening distraktor va C2 Grammar bosqichini yuqori aniqlikda yakunlang.",
    badge: 'BEPUL',
    leftBadge: 'DECATHLON',
    emoji: '🏅',
    accentEmoji: '🚩',
    gradient: 'from-blue-900 to-slate-950',
    bgCss: 'linear-gradient(135deg, #1E3A8A 0%, #0F172A 100%)',
    mechanic: 'marathon',
  },
  {
    id: 'turbo_race',
    title: 'Paraphrase Speed Lab',
    subtitle: 'Cambridge Reading parafrazini tezkor aniqlash',
    howToPlay:
      "PRO Speed Lab: Murakkab Cambridge Reading parafrazlariga ketma-ket javob berib qayta ishlash tezligingizni 100% ga olib chiqing.",
    isPro: true,
    badge: 'PRO',
    leftBadge: 'PARAPHRASE',
    emoji: '⚡',
    accentEmoji: '📈',
    gradient: 'from-emerald-900 to-slate-950',
    bgCss: 'linear-gradient(135deg, #064E3B 0%, #0F172A 100%)',
    mechanic: 'turbo_race',
  },
  {
    id: 'gravity',
    title: 'Rapid C2 Recall Reflex',
    subtitle: 'Vaqt chegarasida faol C2 leksik eslab qolish',
    howToPlay:
      "PRO Reflex Lab: Taymer tugashidan oldin tushayotgan C2 akademik so'zning aniq sinonimini toping. 3 ta xato limiti mavjud.",
    isPro: true,
    badge: 'PRO',
    leftBadge: 'HARD C2',
    emoji: '🧠',
    accentEmoji: '⏱️',
    gradient: 'from-cyan-900 to-slate-950',
    bgCss: 'linear-gradient(135deg, #0E7490 0%, #020617 100%)',
    mechanic: 'gravity',
  },
  {
    id: 'crossword',
    title: 'C1–C2 Academic Crossword',
    subtitle: 'Rasmiy Cambridge leksikasi bo‘yicha krossvord',
    howToPlay:
      "PRO Akademik Krossvord: O'ngdagi C1–C2 izohlar bo'yicha katakchalarga inglizcha akademik so'zlarni yozing va 'Tekshirish' tugmasini bosing.",
    isPro: true,
    badge: 'PRO',
    leftBadge: 'C1-C2',
    emoji: '🧩',
    accentEmoji: '✍️',
    gradient: 'from-violet-900 to-slate-950',
    bgCss: 'linear-gradient(135deg, #4C1D95 0%, #0F172A 100%)',
    mechanic: 'crossword',
  },
  {
    id: 'collocations',
    title: 'Academic Collocations Lab',
    subtitle: 'Band 9.0 rasmiy fe’l + ot birikmalari aniqligi',
    howToPlay:
      "PRO Collocations Lab: 60 soniya ichida Cambridge Writing & Speaking uchun eng tabiiy akademik so'z birikmalarini tanlang va seriyani saqlang.",
    isPro: true,
    badge: 'PRO',
    leftBadge: 'LEXIS PRO',
    emoji: '📘',
    accentEmoji: '✨',
    gradient: 'from-sky-900 to-slate-950',
    bgCss: 'linear-gradient(135deg, #0369A1 0%, #0F172A 100%)',
    mechanic: 'collocations',
  },
  {
    id: 'hedging_audit',
    title: 'Hedging & Academic Tone',
    subtitle: 'Writing Task 2 ehtiyotkor uslub va modal tahlil',
    howToPlay:
      "PRO Tone Calibrator: Qaysi akademik gap keskin umumlashtirishdan holi va haqiqiy Band 9 ehtiyotkor ilmiy ohang (hedging) da yozilganini toping.",
    isPro: true,
    badge: 'PRO',
    leftBadge: 'TONE C2',
    emoji: '🏛️',
    accentEmoji: '⚖️',
    gradient: 'from-indigo-900 to-slate-950',
    bgCss: 'linear-gradient(135deg, #3730A3 0%, #0F172A 100%)',
    mechanic: 'hedging_audit',
  },
  {
    id: 'data_trends',
    title: 'Task 1 Data & Trend Lab',
    subtitle: 'Grafik, foiz va o‘sish dinamikasi bo‘yicha aniq tasvir',
    howToPlay:
      "PRO Task 1 Data Lab: Academic Writing Task 1 jadval va diagrammalarini tasvirlashda Band 8.5–9.0 darajasidagi aniq miqdoriy iboralarni tanlang.",
    isPro: true,
    badge: 'PRO',
    leftBadge: 'TASK 1 DATA',
    emoji: '📈',
    accentEmoji: '🎯',
    gradient: 'from-teal-900 to-slate-950',
    bgCss: 'linear-gradient(135deg, #0F766E 0%, #0F172A 100%)',
    mechanic: 'data_trends',
  },
];

export interface HardVocabItem {
  word: string;
  synonym: string;
  uz: string;
  definition: string;
}

export const HARD_IELTS_VOCAB: HardVocabItem[] = [
  { word: 'UBIQUITOUS', synonym: 'Omnipresent', uz: 'Hamma joyda uchraydigan', definition: 'Present, appearing, or found everywhere simultaneously' },
  { word: 'EXACERBATE', synonym: 'Aggravate', uz: 'Yanada og\'irlashtirmoq', definition: 'Make a problem, bad situation, or negative feeling worse' },
  { word: 'EPHEMERAL', synonym: 'Transitory', uz: 'Qisqa muddatli, o\'tkinchi', definition: 'Lasting for a very short time' },
  { word: 'OBFUSCATE', synonym: 'Obscure', uz: 'Chalkashtirib yubormoq', definition: 'Render obscure, unclear, or unintelligible' },
  { word: 'CORROBORATE', synonym: 'Substantiate', uz: 'Dalil bilan tasdiqlamoq', definition: 'Confirm or give support to a statement, theory, or finding' },
  { word: 'AMELIORATE', synonym: 'Mitigate', uz: 'Yaxshilamoq, yumshatmoq', definition: 'Make something bad or unsatisfactory better' },
  { word: 'DICHOTOMY', synonym: 'Bifurcation', uz: 'Ikki qarama-qarshi bo\'linish', definition: 'A division or contrast between two opposed things' },
  { word: 'EQUIVOCAL', synonym: 'Ambiguous', uz: 'Noaniq, ikki ma\'noli', definition: 'Open to more than one interpretation; deliberately unclear' },
  { word: 'FASTIDIOUS', synonym: 'Meticulous', uz: 'O\'ta sinchkov, nozik', definition: 'Very attentive to and concerned about accuracy and detail' },
  { word: 'PERNICIOUS', synonym: 'Deleterious', uz: 'Yashirin zararli, halokatli', definition: 'Having a harmful effect, especially in a gradual or subtle way' },
  { word: 'TRENCHANT', synonym: 'Incisive', uz: 'O\'tkir, keskin va aniq', definition: 'Vigorous or incisive in expression or style' },
  { word: 'RECALCITRANT', synonym: 'Obstinate', uz: 'Bo\'ysunmas, qaysar', definition: 'Having an obstinately uncooperative attitude toward authority' },
  { word: 'PROLIFERATION', synonym: 'Escalation', uz: 'Tez ko\'payib tarqalish', definition: 'Rapid increase in numbers or spread of something' },
  { word: 'SALUTARY', synonym: 'Beneficial', uz: 'Foydali, saboq bo\'ladigan', definition: 'Producing good effects; beneficial, especially after difficulty' },
  { word: 'TENUOUS', synonym: 'Flimsy', uz: 'Kuchsiz, zaif asosli', definition: 'Very weak or slight; lacking strong empirical support' },
  { word: 'VERACITY', synonym: 'Authenticity', uz: 'Haqqoniylik, rostlik', definition: 'Conformity to facts; accuracy and truthfulness' },
];

export interface HardIeltsMcq {
  prompt: string;
  context?: string;
  options: string[];
  correct: number;
  explanation: string;
  category: string;
}

export const HARD_IELTS_MCQS: HardIeltsMcq[] = [
  {
    category: 'Inversion & C2 Grammar',
    prompt: 'Not only ______ the municipal transit budget, but the council also deferred essential bridge repairs.',
    options: ['the administration slashed', 'did the administration slash', 'slashed the administration', 'had slashed the administration'],
    correct: 1,
    explanation: '"Not only" bilan boshlangan negativ inversiyada yordamchi fe\'l (did) egadan oldin keladi: "Not only did the administration slash...".',
  },
  {
    category: 'Band 9 Collocation',
    prompt: 'The newly discovered paleoclimatic core samples ______ serious doubt on linear glacial melt projections.',
    options: ['threw', 'projected', 'cast', 'planted'],
    correct: 2,
    explanation: 'Rasmiy akademik kollokatsiya: "cast serious doubt on" (jiddiy shubha ostiga qo\'ymoq).',
  },
  {
    category: 'Academic Lexical Trap',
    prompt: 'Although the policy appeared ______ on the surface, its long-term fiscal repercussions proved deeply regressive.',
    options: ['pernicious', 'draconian', 'deleterious', 'benign'],
    correct: 3,
    explanation: '"Although" ziddiyatni bildiradi: uzoq muddatda "regressive" (zararli) bo\'lgani uchun sirtdan "benign" (zararsiz/ijobiy) ko\'ringan.',
  },
  {
    category: 'Cambridge 19 Paraphrase',
    prompt: 'Original: "Empirical evidence for the hypothesis remains conspicuously scant." Which option accurately paraphrases this?',
    options: [
      'Researchers uncovered abundant proof validating the model.',
      'Substantive data supporting the theory is notably deficient.',
      'The hypothesis was universally rejected by peer reviewers.',
      'Experimental results were deliberately falsified in the lab.',
    ],
    correct: 1,
    explanation: '"Conspicuously scant" = "notably deficient" (sezilarli darajada yetishmaydi/kam).',
  },
  {
    category: 'Subjunctive Precision',
    prompt: 'The regulatory committee insisted that every pharmaceutical trial ______ independent peer verification prior to licensing.',
    options: ['undergoes', 'underwent', 'undergo', 'is undergoing'],
    correct: 2,
    explanation: '"Insisted that + subject + bare infinitive" (Mandative Subjunctive): barcha shaxslar uchun "undergo" ishlatiladi.',
  },
  {
    category: 'Hedging & Academic Tone',
    prompt: 'Select the sentence demonstrating true Band 9 academic hedging rather than sweeping overgeneralization:',
    options: [
      'City noise definitely destroys every resident\'s health immediately.',
      'Nobody can sleep well in big cities because traffic is always terrible.',
      'Acoustic pollution proves 100% that urban planning has failed everywhere.',
      'Preliminary longitudinal data suggests a tentative correlation between urban noise and sleep fragmentation.',
    ],
    correct: 3,
    explanation: 'IELTS Writing Task 2 da "suggests a tentative correlation" kabi ehtiyotkor (hedging) akademik uslub Band 9 beradi.',
  },
  {
    category: 'True / False / Not Given Trap',
    prompt: 'Text: "While lithium extraction consumes vast aquifers, sodium-ion batteries bypass lithium altogether, though their lower energy density currently restricts them to stationary grid storage." Statement: "Sodium-ion cells will replace lithium batteries in long-range electric aviation by 2030."',
    options: ['FALSE', 'NOT GIVEN', 'TRUE', 'CONTRADICTED'],
    correct: 1,
    explanation: 'Matnda elektr aviatsiya yoki 2030-yil prognozi haqida umuman ma\'lumot yo\'q — demak NOT GIVEN.',
  },
  {
    category: 'C2 Prepositional Collocation',
    prompt: 'Rapid urbanization is often accompanied by infrastructural strain that is ______ equitable social mobility.',
    options: ['conducive of', 'detrimental for', 'inimical to', 'impervious at'],
    correct: 2,
    explanation: '"Inimical to" (ziddiyatli, zararli/to\'sqinlik qiluvchi) to\'g\'ri predlogli birikma. ("Conducive to", "detrimental to", "impervious to" ishlatiladi).',
  },
  {
    category: 'Listening Distractor Trap',
    prompt: 'Speaker: "We initially scheduled the symposium for the 14th in Hall B, then moved it to the 16th; however, due to a keynote flight delay, it will now convene on the 18th in the Main Auditorium." When & where is it?',
    options: ['16th, Hall B', '14th, Main Auditorium', '16th, Main Auditorium', '18th, Main Auditorium'],
    correct: 3,
    explanation: 'IELTS Listening Section 3-4 da uch martalik o\'zgarish bo\'ladi: 14 -> 16 -> yakuniy 18th in Main Auditorium.',
  },
  {
    category: 'Discourse Marker Precision',
    prompt: '______ the substantial capital expenditure required for geothermal drilling, the amortized cost per megawatt-hour remains remarkably competitive.',
    options: ['Consequently', 'Notwithstanding', 'Furthermore', 'Inasmuch as'],
    correct: 1,
    explanation: '"Notwithstanding" (= Despite / ...ga qaramasdan) katta xarajat va raqobatbardosh narx o\'rtasidagi ziddiyatni bog\'laydi.',
  },
  {
    category: 'Mixed Conditional C2',
    prompt: 'Had the central bank intervened more decisively in 2021, sovereign borrowing yields ______ significantly lower today.',
    options: ['would have been', 'will be', 'would be', 'had been'],
    correct: 2,
    explanation: '"today" hozirgi natijani ko\'rsatadi (Mixed Conditional): o\'tgan shart ("Had... intervened") + hozirgi natija ("would be").',
  },
  {
    category: 'C2 Academic Synonym',
    prompt: 'The sociologist offered a ______ critique of meritocratic myths, exposing subtle class barriers ignored in earlier studies.',
    options: ['cursory', 'superficial', 'trenchant', 'complacent'],
    correct: 2,
    explanation: '"Trenchant" — o\'tkir, keskin va chuqur tahliliy degan ma\'noni beradi.',
  },
  {
    category: 'Participle Clause Precision',
    prompt: '______ by decades of unregulated trawling, the benthic ecosystem required twenty years of strict maritime protection to recover.',
    options: ['Depleting', 'Having depleted', 'Depleted', 'To deplete'],
    correct: 2,
    explanation: 'Ekotizim "depleted" (majhul nisbatda holdan toydirilgan), shuning uchun Past Participle ("Depleted by...") ishlatiladi.',
  },
  {
    category: 'Speaking Band 9 Idiom Register',
    prompt: 'Which response best fits IELTS Speaking Part 3 when acknowledging two competing economic perspectives?',
    options: [
      'It is totally good and bad at the exact same time, I guess.',
      'This issue is a double-edged sword, yielding rapid industrial growth while straining ecological resilience.',
      'Everyone agrees money matters more than trees anyway.',
      'Economic things are super complicated so nobody knows anything.',
    ],
    correct: 1,
    explanation: '"A double-edged sword" iborasini "yielding..." va "ecological resilience" kabi rasmiy leksika bilan uyg\'unlashtirish Band 8.5–9.0 beradi.',
  },
];

export interface ComparisonDuelItem {
  topic: string;
  weak: string;
  strong: string;
  reason: string;
}

export const BAND_9_COMPARISON_DUELS: ComparisonDuelItem[] = [
  {
    topic: 'Writing Task 2 — Cause & Effect',
    weak: 'A lot of people moving to cities makes traffic really bad and causes pollution.',
    strong: 'Accelerated rural-to-urban migration precipitates severe traffic congestion and exacerbates atmospheric degradation.',
    reason: 'Nominalization ("rural-to-urban migration") va C2 fe\'llar ("precipitates", "exacerbates") Lexical Resource ni Band 9 ga ko\'taradi.',
  },
  {
    topic: 'Speaking Part 3 — Education Policy',
    weak: 'If the government gives more money to schools, students will study better.',
    strong: 'Substantial fiscal allocation toward public pedagogy is poised to elevate academic attainment across socioeconomic strata.',
    reason: '"Fiscal allocation", "pedagogy", "academic attainment" kabi aniq akademik iboralar Band 8.5–9.0 mezonidir.',
  },
  {
    topic: 'Writing Task 1 — Trend Precision',
    weak: 'The number of solar panels went up very fast from 2015 to 2025.',
    strong: 'Photovoltaic installations experienced an exponential surge between 2015 and 2025, outpacing fossil-fuel capacity additions.',
    reason: '"Exponential surge" va "outpacing" dinamik taqqoslashni aniq ifodalaydi.',
  },
  {
    topic: 'Academic Concession',
    weak: 'Even though technology is good, sometimes it makes people lazy.',
    strong: 'While ubiquitous digital automation undeniably streamlines productivity, an overreliance on algorithmic tools risks eroding cognitive autonomy.',
    reason: 'Murakkab ergash gap ("While...") va chuqur tahliliy lug\'at Coherence hamda Grammar ballini oshiradi.',
  },
];

export interface CaravanSequencePuzzle {
  title: string;
  correctOrder: string[];
  explanation: string;
}

export const CARAVAN_PUZZLES: CaravanSequencePuzzle[] = [
  {
    title: 'Topic: Urban Microclimates & Green Roofs (Band 9 Paragraph)',
    correctOrder: [
      'Unchecked metropolitan expansion has intensified the urban heat island effect, elevating nocturnal temperatures in dense concrete districts.',
      'To counteract this thermal anomaly, municipal planners increasingly mandate vegetative roof systems on commercial developments.',
      'Through evapotranspiration and solar shading, these botanical canopies reduce ambient rooftop heat by up to four degrees Celsius.',
      'Consequently, widespread adoption of green architecture not only curtails summer cooling demand but also bolsters urban biodiversity.',
    ],
    explanation: 'Mantiqiy zanjir: Muammo (heat island) -> Yechim (green roofs) -> Mexanizm (evapotranspiration) -> Natija (Consequently...).',
  },
  {
    title: 'Topic: Algorithmic Bias in Hiring (Band 9 Essay Body)',
    correctOrder: [
      'Proponents of automated recruitment contend that machine-learning screening eliminates subjective human prejudice from initial candidate evaluation.',
      'However, empirical audits reveal that neural networks trained on historical corporate records frequently perpetuate entrenched demographic disparities.',
      'For instance, an algorithm calibrated on past executive promotions may inadvertently penalize applicants from underrepresented backgrounds.',
      'Therefore, algorithmic transparency and regular human oversight remain indispensable to ensure equitable hiring practices.',
    ],
    explanation: 'Band 9 Coherence: Da\'vo (Proponents) -> Raddiya (However) -> Misol (For instance) -> Xulosa (Therefore).',
  },
];

export interface BasketSortData {
  categories: { id: string; label: string; color: string }[];
  items: { text: string; categoryId: string; hint: string }[];
}

export const BASKET_SORT_DATA: BasketSortData = {
  categories: [
    { id: 'contrast', label: 'Ziddiyat (Contrast)', color: 'from-rose-500 to-pink-600' },
    { id: 'cause', label: 'Sabab / Oqibat (Cause)', color: 'from-sky-500 to-blue-600' },
    { id: 'hedging', label: 'Ehtiyotkorlik (Hedging)', color: 'from-amber-500 to-orange-600' },
    { id: 'emphasis', label: 'Kuchaytirish (Emphasis)', color: 'from-emerald-500 to-teal-600' },
  ],
  items: [
    { text: 'Notwithstanding', categoryId: 'contrast', hint: '...ga qaramasdan' },
    { text: 'Albeit', categoryId: 'contrast', hint: 'garchi ... bo\'lsa-da' },
    { text: 'Precipitate', categoryId: 'cause', hint: 'keskin keltirib chiqarmoq' },
    { text: 'Stem from', categoryId: 'cause', hint: '...dan kelib chiqmoq' },
    { text: 'Ostensibly', categoryId: 'hedging', hint: 'ko\'rinishidan, ehtimol' },
    { text: 'Plausibly', categoryId: 'hedging', hint: 'haqiqatga yaqin tarzda' },
    { text: 'Indispensable', categoryId: 'emphasis', hint: 'mutlaqo ajralmas/zarur' },
    { text: 'Paramount', categoryId: 'emphasis', hint: 'eng ustuvor, birinchi darajali' },
  ],
};

export interface CrosswordData {
  size: number;
  clues: {
    id: number;
    word: string;
    dir: 'across' | 'down';
    row: number;
    col: number;
    clue: string;
  }[];
}

export const IELTS_CROSSWORD: CrosswordData = {
  size: 9,
  clues: [
    { id: 1, word: 'MITIGATE', dir: 'across', row: 1, col: 0, clue: 'Make less severe or painful (Band 8.5 verb)' },
    { id: 2, word: 'INVERT', dir: 'down', row: 1, col: 1, clue: 'Put upside down or reverse position (Grammar term root)' },
    { id: 3, word: 'TENUOUS', dir: 'down', row: 1, col: 2, clue: 'Very weak or slight, e.g. a ____ link' },
    { id: 4, word: 'EPHEMERAL', dir: 'across', row: 4, col: 0, clue: 'Lasting for a very short time' },
    { id: 5, word: 'LUCID', dir: 'down', row: 4, col: 8, clue: 'Expressed clearly; easy to understand' },
  ],
};

export interface WordSearchPuzzle {
  grid: string[][];
  targets: { word: string; clue: string }[];
}

export const IELTS_WORD_SEARCH: WordSearchPuzzle = {
  grid: [
    ['M', 'I', 'T', 'I', 'G', 'A', 'T', 'E'],
    ['P', 'A', 'R', 'A', 'D', 'I', 'G', 'M'],
    ['T', 'E', 'N', 'U', 'O', 'U', 'S', 'Q'],
    ['L', 'U', 'C', 'I', 'D', 'X', 'Z', 'B'],
    ['C', 'O', 'H', 'E', 'R', 'E', 'N', 'T'],
    ['N', 'A', 'S', 'C', 'E', 'N', 'T', 'V'],
    ['R', 'E', 'F', 'U', 'T', 'E', 'K', 'J'],
    ['V', 'E', 'R', 'A', 'C', 'I', 'T', 'Y'],
  ],
  targets: [
    { word: 'MITIGATE', clue: 'Make a severe problem less harmful' },
    { word: 'PARADIGM', clue: 'A typical model or pattern of thinking' },
    { word: 'TENUOUS', clue: 'Weak, uncertain, or lacking strong evidence' },
    { word: 'COHERENT', clue: 'Logical and consistent (IELTS Writing criterion)' },
    { word: 'NASCENT', clue: 'Just coming into existence; emerging' },
    { word: 'VERACITY', clue: 'Accuracy and truthfulness of facts' },
  ],
};
