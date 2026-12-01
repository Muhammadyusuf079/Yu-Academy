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
    | 'crossword';
}

export const IELTS_GAMES_CATALOG: IeltsGameMeta[] = [
  {
    id: 'tug_of_war',
    title: 'Arqon tortish',
    subtitle: 'Band 8.5 tezlik va sinonim dueli',
    howToPlay:
      "Cambridge Examiner AI bilan arqon tortish bellashuvi! Har bir to'g'ri C1–C2 javobingiz arqonni siz tomonga +20% tortadi, xato javob esa raqibga -15% beradi. Marra (100%) ga birinchi bo'lib yeting!",
    badge: 'BEPUL',
    emoji: '🪢',
    accentEmoji: '🎓',
    gradient: 'from-blue-500 to-indigo-600',
    bgCss: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)',
    mechanic: 'tug_of_war',
  },
  {
    id: 'wheel',
    title: "G'ildirak",
    subtitle: 'Tasodifiy C1–C2 IELTS sinov charxi',
    howToPlay:
      "Charxpalakni aylantiring! G'ildirak to'xtagan sektorga qarab sizga murakkab IELTS Reading TFNG, Listening tuzoq yoki Band 9 Grammatika savoli va 2x XP bonusi tushadi.",
    badge: 'BEPUL',
    emoji: '🎡',
    accentEmoji: '✨',
    gradient: 'from-pink-500 to-rose-600',
    bgCss: 'linear-gradient(135deg, #EC4899 0%, #DB2777 100%)',
    mechanic: 'wheel',
  },
  {
    id: 'memory',
    title: 'Xotira',
    subtitle: 'Band 9 akademik juftliklarni eslash',
    howToPlay:
      "12 ta yopiq karta orasidan C2 akademik so'z va uning aniq sinonimi (masalan: UBIQUITOUS ↔ Omnipresent) juftliklarini eng kam urinishda toping.",
    badge: 'BEPUL',
    emoji: '🧠',
    accentEmoji: '🃏',
    gradient: 'from-amber-500 to-orange-600',
    bgCss: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
    mechanic: 'memory',
  },
  {
    id: 'race',
    title: 'Poyga',
    subtitle: 'Grammar Inversion & C2 poygasi',
    howToPlay:
      "60 soniyalik poyga! Ketma-ket 5 ta C2 inversiya va akademik savolga to'g'ri javob berib, mashinangizni marra chizig'iga olib chiqing.",
    badge: 'BEPUL',
    emoji: '🏎️',
    accentEmoji: '⚡',
    gradient: 'from-emerald-500 to-green-600',
    bgCss: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
    mechanic: 'race',
  },
  {
    id: 'live_blitz',
    title: 'IELTS Live',
    subtitle: 'Cambridge 19 jonli blits bellashuvi',
    howToPlay:
      "PRO Jonli Arena: Vaqt bosimi ostida top-o'quvchilar bilan jonli reytingda bellashing! Har bir ketma-ket to'g'ri javob seriyangizni oshirib, +200 XP gacha keltiradi.",
    isPro: true,
    badge: 'PRO',
    leftBadge: '• Jonli',
    emoji: '📱',
    accentEmoji: '🔥',
    gradient: 'from-indigo-500 to-violet-600',
    bgCss: 'linear-gradient(135deg, #6366F1 0%, #4F46E5 100%)',
    mechanic: 'live_blitz',
  },
  {
    id: 'anagram',
    title: "So'z topish",
    subtitle: "C2 akademik so'zlarni harfdan yig'ing",
    howToPlay:
      "Berilgan C2 akademik ta'rif va sinonim yordamida aralashgan harflarni to'g'ri tartibda bosib asl IELTS so'zini yig'ing.",
    badge: 'BEPUL',
    emoji: '🔤',
    accentEmoji: '🧩',
    gradient: 'from-teal-500 to-emerald-600',
    bgCss: 'linear-gradient(135deg, #14B8A6 0%, #0D9488 100%)',
    mechanic: 'anagram',
  },
  {
    id: 'which_stronger',
    title: 'Qaysi kuchliroq?',
    subtitle: 'Band 6.5 vs Band 9.0 iboralarni ajrating',
    howToPlay:
      "Ikkita variantdan qay biri Cambridge Examiner mezonlari bo'yicha haqiqiy Band 8.5–9.0 akademik uslubda yozilganini tanlang.",
    badge: 'BEPUL',
    emoji: '⚖️',
    accentEmoji: '🏆',
    gradient: 'from-blue-600 to-indigo-700',
    bgCss: 'linear-gradient(135deg, #4F46E5 0%, #4338CA 100%)',
    mechanic: 'which_stronger',
  },
  {
    id: 'mystery_box',
    title: 'Quti ochish',
    subtitle: "Sirli qutidagi og'ir IELTS tuzoqlari",
    howToPlay:
      "6 ta sirli qutidan birini tanlang. Har bir quti ichida Listening/Reading tuzoqli savoli yashiringan — yechib +110 XP yuting!",
    badge: 'BEPUL',
    emoji: '🎁',
    accentEmoji: '❓',
    gradient: 'from-sky-500 to-blue-600',
    bgCss: 'linear-gradient(135deg, #0EA5E9 0%, #0284C7 100%)',
    mechanic: 'mystery_box',
  },
  {
    id: 'word_search',
    title: "So'z qidirish",
    subtitle: "Izoh bo'yicha matritsadan C2 so'z toping",
    howToPlay:
      "O'ng tomondagi izohlarni o'qing va 8×8 harflar jadvalidan yashiringan 6 ta C2 akademik so'zning harflarini ketma-ket belgilab toping.",
    badge: 'BEPUL',
    emoji: '🔍',
    accentEmoji: '📝',
    gradient: 'from-emerald-600 to-teal-700',
    bgCss: 'linear-gradient(135deg, #16A34A 0%, #15803D 100%)',
    mechanic: 'word_search',
  },
  {
    id: 'flash_card',
    title: 'IELTS Card',
    subtitle: 'True / False / Not Given tezkor kartalar',
    howToPlay:
      "Tezkor Reading & Grammar kartochkalarini ketma-ket yeching, seriyangizni saqlang va Band 9 aniqlikka erishing!",
    badge: '• Jonli',
    emoji: '🪪',
    accentEmoji: '🎯',
    gradient: 'from-purple-500 to-violet-700',
    bgCss: 'linear-gradient(135deg, #9333EA 0%, #7E22CE 100%)',
    mechanic: 'flash_card',
  },
  {
    id: 'fishing',
    title: 'Baliq Ovlash',
    subtitle: "To'g'ri C2 sinonimli baliqni tuting!",
    howToPlay:
      "Yuqorida ko'rsatilgan C2 so'zining aniq sinonimini ko'tarib yurgan to'g'ri baliqni bosing va ovlang!",
    badge: 'BEPUL',
    emoji: '🎣',
    accentEmoji: '🐟',
    gradient: 'from-sky-400 to-cyan-600',
    bgCss: 'linear-gradient(135deg, #0284C7 0%, #0369A1 100%)',
    mechanic: 'fishing',
  },
  {
    id: 'basket',
    title: 'Savat',
    subtitle: 'Linking words & Collocations saralash',
    howToPlay:
      "Yuqorida chiqqan akademik iboraning ma'nosiga qarab uni to'g'ri savatga (Ziddiyat, Sabab, Hedging yoki Kuchaytirish) joylashtiring.",
    badge: 'BEPUL',
    emoji: '🧺',
    accentEmoji: '📚',
    gradient: 'from-orange-500 to-amber-600',
    bgCss: 'linear-gradient(135deg, #EA580C 0%, #C2410C 100%)',
    mechanic: 'basket',
  },
  {
    id: 'caravan',
    title: 'Karvon',
    subtitle: 'Band 9 insho mantiqiy ketma-ketligi',
    howToPlay:
      "PRO Coherence Arena: Aralashib ketgan 4 ta ilmiy gapni Band 9 insho mantiqiga mos ravishda 1 → 2 → 3 → 4 tartibida ketma-ket bosing!",
    isPro: true,
    badge: 'PRO',
    leftBadge: 'BAND 9',
    emoji: '🐪',
    accentEmoji: '📜',
    gradient: 'from-rose-600 to-red-700',
    bgCss: 'linear-gradient(135deg, #DC2626 0%, #B91C1C 100%)',
    mechanic: 'caravan',
  },
  {
    id: 'marathon',
    title: 'IELTS musobaqa',
    subtitle: "Marra sari 4 ko'nikmali qiyin marafon",
    howToPlay:
      "60 soniya ichida 5 ta aralash IELTS Reading, Listening va Grammar bosqichidan o'tib, marafon chempioni bo'ling!",
    badge: 'BEPUL',
    emoji: '🏅',
    accentEmoji: '🚩',
    gradient: 'from-indigo-600 to-blue-700',
    bgCss: 'linear-gradient(135deg, #4338CA 0%, #3730A3 100%)',
    mechanic: 'marathon',
  },
  {
    id: 'turbo_race',
    title: 'IELTS 3D poyga',
    subtitle: 'Paraphrase tezlik trassasida poyga',
    howToPlay:
      "PRO 3D Nitro Trassa: Qiyin Cambridge parafraz savollariga tez javob berib, mashinangiz tezligini 240 km/soatgacha oshiring va raqiblardan o'zing!",
    isPro: true,
    badge: 'PRO',
    leftBadge: '3D',
    emoji: '🚘',
    accentEmoji: '💨',
    gradient: 'from-emerald-500 to-teal-600',
    bgCss: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
    mechanic: 'turbo_race',
  },
  {
    id: 'gravity',
    title: 'Gravitatsiya',
    subtitle: "Tushayotgan C2 meteoritlarni to'xtating",
    howToPlay:
      "PRO Kosmik Himoya: Yuqoridan tushib kelayotgan C2 akademik meteorit yerga urilmasidan oldin uning to'g'ri sinonimini bosib portlating! Sizda 3 ta jon bor.",
    isPro: true,
    badge: 'PRO',
    leftBadge: 'HARD',
    emoji: '🚀',
    accentEmoji: '☄️',
    gradient: 'from-cyan-700 to-slate-800',
    bgCss: 'linear-gradient(135deg, #0E7490 0%, #155E75 100%)',
    mechanic: 'gravity',
  },
  {
    id: 'crossword',
    title: 'Krossvord',
    subtitle: 'Akademik IELTS C1–C2 krossvordi',
    howToPlay:
      "PRO Akademik Krossvord: O'ngdagi C1–C2 izohlar bo'yicha katakchalarga inglizcha akademik so'zlarni yozib chiqing va 'Tekshirish' tugmasini bosing.",
    isPro: true,
    badge: 'PRO',
    leftBadge: 'C1-C2',
    emoji: '⬛',
    accentEmoji: '✍️',
    gradient: 'from-violet-700 to-purple-900',
    bgCss: 'linear-gradient(135deg, #6D28D9 0%, #4C1D95 100%)',
    mechanic: 'crossword',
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
