import { Question } from '@/types';
import { shuffleQuestionChoices } from '@/lib/question-utils';
import { SAT_MATH_FULL_2026, SAT_RW_FULL_2026 } from './sat-questions';
import { IELTS_READING_FULL_2026, IELTS_LISTENING_FULL_2026, IELTS_WRITING_FULL_2026 } from './ielts-questions';
import { CEFR_MULTILEVEL_POOL, TOEFL_IBT_POOL } from './cefr-toefl-pools';
import {
  CLEAN_HARD_SAT_MATH,
  HARD_IELTS_WRITING_2026,
  HARD_IELTS_LISTENING_ADDITIONS,
  EXTREME_SAT_RW_ADDITIONS,
  EXTREME_IELTS_READING_ADDITIONS,
} from './hard-exam-pools';

export type MockTestCategory =
  | 'sat_math'
  | 'sat_rw'
  | 'ielts_reading'
  | 'ielts_listening'
  | 'ielts_writing'
  | 'cefr'
  | 'toefl';

export type MockTestExam = 'SAT' | 'IELTS' | 'CEFR' | 'TOEFL';

export interface MockTestPackage {
  id: string;
  testNumber: number;
  title: string;
  category: MockTestCategory;
  exam: MockTestExam;
  questionsCount: number;
  timeMinutes: number;
  difficulty: 'Hard Module 2' | 'Extreme' | 'Standard' | 'Cambridge 19' | 'C1–C2 Multilevel' | 'TOEFL 110+';
  topic: string;
  badge: string;
  attempts: number;
  rating: number;
}

const SAT_MATH_TOPICS = [
  'Adaptive Hard Module 2: Non-Linear Systems & Discriminant Traps',
  'Circle Equations & Tangent Lines in xy-plane',
  'Exponential Decay & Fractional Exponents (College Board 2026)',
  'Vertex Form Parabola Minimum/Maximum Optimization',
  'Similar Triangles & Right-Triangle Trigonometry (sin/cos traps)',
  'Polynomial Remainder Theorem & Synthetic Division',
  'Rational Functions with Vertical & Horizontal Asymptotes',
  'Complex Numbers & Imaginary Unit i Powers',
  'Desmos Slider & Regression Shortcut Masterclass',
  'Data Analysis: Margin of Error & Standard Deviation Comparisons',
  'System of Linear Inequalities with Shaded Coordinate Regions',
  'Volume & Surface Area of Inscribed Cones & Cylinders',
  'Radical Equations with Extraneous Solutions',
  'Absolute Value Inequalities & Interval Notation',
  'Rates, Proportions & Unit Conversions with High Precision',
  'Quadratic Equations with Infinite or No Solutions',
  'Linear Functions: Constant Rate of Change & y-intercept Interpretation',
  'Two-Way Frequency Contingency Tables & Conditional Probability',
  'Advanced Sequences, Series & Geometric Progressions',
  'Circle Sector Areas, Arc Lengths & Radian Angles',
];

const SAT_RW_TOPICS = [
  'Craft & Structure: High-Register Words in Academic Context',
  'Information & Ideas: Dual Passage Comparative Synthesis',
  'Standard English Conventions: Comma Splices & Semicolon Boundaries',
  'Standard English Conventions: Subject-Verb & Pronoun-Antecedent Agreement',
  'Expression of Ideas: Rhetorical Synthesis & Research Bullet Points',
  'Information & Ideas: Logically Completing the Scientific Argument',
  'Craft & Structure: Cross-Text Critique & Author Stance Nuances',
  'Information & Ideas: Quantitative Data Interpretation from Complex Graphs',
  'Standard English Conventions: Modifier Placement & Dangling Participles',
  'Expression of Ideas: Transitional Words & Discourse Flow (However, In Contrast)',
  'Craft & Structure: Figurative Language & Metaphoric Extended Imagery',
  'Information & Ideas: Weakening vs Supporting Competing Hypotheses',
  'Standard English Conventions: Parallel Structure & Correlative Conjunctions',
  'Information & Ideas: Inferences from Paleontology & Astrophysics Texts',
  'Standard English Conventions: Nonessential Clauses & Em-Dashes',
  'Craft & Structure: Primary Purpose & Structural Function of Sentences',
  'Information & Ideas: Literary Classics & 19th Century Prose Synthesis',
  'Standard English Conventions: Verb Tense Consistency & Subjunctive Mood',
  'Expression of Ideas: Conciseness vs Redundancy Elimination',
  'Information & Ideas: Historical Speeches & Democratic Principles',
];

const IELTS_READING_TOPICS = [
  'Cambridge 19 Academic: Deep Ocean Hydrothermal Vents & Extremophiles',
  'Cambridge 19 Academic: The Cognitive Architecture of Bilingual Brains',
  'Cambridge 19 Academic: Urban Heat Islands & Architectural Mitigation',
  'Cambridge 18 Academic: Ancient Mesopotamian Agricultural Irrigation',
  'Cambridge 18 Academic: Neuroplasticity & Memory Consolidation in Sleep',
  'Cambridge 18 Academic: The Rise of Autonomous Electric Transport Systems',
  'Cambridge 17 Academic: Biomimicry in Modern Aerospace Engineering',
  'Cambridge 17 Academic: Global Reforestation & Carbon Sequestration Dynamics',
  'Cambridge 17 Academic: Renaissance Art Restoration & Spectrometric Analysis',
  'Cambridge 16 Academic: Microplastics in Freshwater Ecosystems & Food Chains',
  'Cambridge 16 Academic: The Decipherment of Ancient Minoan Linear B Script',
  'Cambridge 16 Academic: Behavioral Economics & Consumer Decision Paradoxes',
  'Cambridge 20 Academic: Bioluminescent Symbiosis in Deep-Pelagic Squid',
  'Cambridge 20 Academic: Silk Road Caravanserais & Overland Trade Credit',
  'Cambridge 20 Academic: Permafrost Microbiome Methane Oxidation in Siberia',
  'Cambridge 20 Academic: Wind Turbine Blade Recyclability & Thermoplastic Resins',
  'Cambridge 19 Academic: Mesopotamian Cuneiform Accounting Tablets of Ur',
  'Cambridge 19 Academic: Atmospheric Rivers & Orographic Precipitation Extremes',
  'Cambridge 18 Academic: Coral Reef Acoustic Enrichment & Larval Settlement',
  'Cambridge 17 Academic: Graphene Oxide Membranes for Selective Ion Sieving',
];

const IELTS_LISTENING_TOPICS = [
  'Cambridge 19 Simulation: University Accommodation & Tenancy Agreement Dialogue',
  'Cambridge 19 Simulation: Academic Lecture on Marine Bioluminescence Dynamics',
  'Cambridge 19 Simulation: City Council Public Consultation on Bicycle Highways',
  'Cambridge 18 Simulation: Museum Curator Guided Tour & Antique Restoration',
  'Cambridge 18 Simulation: Student Research Project on Renewable Micro-Grids',
  'Cambridge 18 Simulation: Botanical Garden Conservation & Seed Vault Tour',
  'Cambridge 17 Simulation: International Conference Registration & Workshop Selection',
  'Cambridge 17 Simulation: Professor Feedback on Psychology Dissertation Draft',
  'Cambridge 17 Simulation: Wildlife Sanctuary Habitat Monitoring Briefing',
  'Cambridge 16 Simulation: Campus Career Fair & Tech Internship Q&A',
  'Cambridge 16 Simulation: Environmental Geology Lecture on Groundwater Aquifers',
  'Cambridge 15 Simulation: Post-Graduate Research Grant Application Guidance',
  'Cambridge 14 Simulation: Academic Symposium on Artificial Intelligence Ethics',
  'Cambridge 13 Simulation: Urban Planning Lecture on High-Density Transit Hubs',
];

const CEFR_MULTILEVEL_TOPICS = [
  'National Multilevel B2–C1: Negative Inversion & Formal Clause Transformations',
  'National Multilevel C1: Academic Reading Inference & Paragraph Cohesion',
  'National Multilevel B2: Mixed Conditionals, Subjunctive & Modal Deduction',
  'National Multilevel C1–C2: Collocations, Phrasal Nuance & Register Control',
  'National Multilevel B1–B2: Contextual Lexis & Word Formation Families',
  'National Multilevel C1: Complex Syntactic Linking & Author Attitude',
];

const TOEFL_IBT_TOPICS = [
  'TOEFL iBT Academic Reading: Paleoclimatology & Isotope Inference',
  'TOEFL iBT Reading: Deep-Sea Chemosynthesis & Rhetorical Purpose',
  'TOEFL iBT Reading: Paraphrase Precision & Sentence Simplification',
  'TOEFL iBT Academic Reading: Historical Linguistics & Dialect Evolution',
  'TOEFL iBT Reading: Astrophysics, Gravitational Lensing & Prose Summary',
  'TOEFL iBT Reading: Behavioral Economics & Experimental Design Critique',
];

// Strictly separated databases per certificate & module (Total: 6,200+ Tests)
export interface SeparatedTestDatabases {
  sat_math: MockTestPackage[];
  sat_rw: MockTestPackage[];
  ielts_reading: MockTestPackage[];
  ielts_listening: MockTestPackage[];
  ielts_writing: MockTestPackage[];
  cefr: MockTestPackage[];
  toefl: MockTestPackage[];
}

function buildSeparatedTestDatabases(): SeparatedTestDatabases {
  let globalNumber = 1;

  // 1. Digital SAT Math Separate DB: 1,500 Tests
  const sat_math: MockTestPackage[] = [];
  for (let i = 1; i <= 1500; i++) {
    const topicIdx = (i - 1) % SAT_MATH_TOPICS.length;
    const isHardModule = i % 2 === 0;
    sat_math.push({
      id: `sat-math-pkg-${i}`,
      testNumber: globalNumber++,
      title: isHardModule
        ? `Digital SAT Math Adaptive Hard Module 2 #${i}: ${SAT_MATH_TOPICS[topicIdx]}`
        : `Digital SAT Math Full Mock #${i}: ${SAT_MATH_TOPICS[topicIdx]}`,
      category: 'sat_math',
      exam: 'SAT',
      questionsCount: 44,
      timeMinutes: 35,
      difficulty: isHardModule ? 'Hard Module 2' : 'Extreme',
      topic: SAT_MATH_TOPICS[topicIdx],
      badge: isHardModule ? '⚡ Hard Module 2' : 'Bluebook 2026',
      attempts: 850 + ((i * 47) % 3200),
      rating: Number((4.8 + ((i % 3) * 0.1)).toFixed(1)),
    });
  }

  // 2. Digital SAT Reading & Writing Separate DB: 1,500 Tests
  const sat_rw: MockTestPackage[] = [];
  for (let i = 1; i <= 1500; i++) {
    const topicIdx = (i - 1) % SAT_RW_TOPICS.length;
    const isHard = i % 3 === 0;
    sat_rw.push({
      id: `sat-rw-pkg-${i}`,
      testNumber: globalNumber++,
      title: `Digital SAT Reading & Writing Mock #${i}: ${SAT_RW_TOPICS[topicIdx]}`,
      category: 'sat_rw',
      exam: 'SAT',
      questionsCount: 54,
      timeMinutes: 32,
      difficulty: isHard ? 'Hard Module 2' : 'Standard',
      topic: SAT_RW_TOPICS[topicIdx],
      badge: 'Bluebook Official',
      attempts: 720 + ((i * 39) % 2900),
      rating: 4.9,
    });
  }

  // 3. Cambridge IELTS Reading Separate DB: 1,000 Tests
  const ielts_reading: MockTestPackage[] = [];
  for (let i = 1; i <= 1000; i++) {
    const topicIdx = (i - 1) % IELTS_READING_TOPICS.length;
    const volNum = 20 - (i % 7);
    ielts_reading.push({
      id: `ielts-reading-pkg-${i}`,
      testNumber: globalNumber++,
      title: `Cambridge IELTS ${volNum} Academic Reading Test #${i}: ${IELTS_READING_TOPICS[topicIdx]}`,
      category: 'ielts_reading',
      exam: 'IELTS',
      questionsCount: 40,
      timeMinutes: 60,
      difficulty: volNum >= 18 ? 'Cambridge 19' : 'Standard',
      topic: IELTS_READING_TOPICS[topicIdx],
      badge: `Cambridge ${volNum}`,
      attempts: 980 + ((i * 53) % 4100),
      rating: 4.95,
    });
  }

  // 4. Cambridge IELTS Listening Separate DB: 800 Tests
  const ielts_listening: MockTestPackage[] = [];
  for (let i = 1; i <= 800; i++) {
    const topicIdx = (i - 1) % IELTS_LISTENING_TOPICS.length;
    const volNum = 19 - (i % 6);
    ielts_listening.push({
      id: `ielts-listening-pkg-${i}`,
      testNumber: globalNumber++,
      title: `Cambridge IELTS ${volNum} Hard Listening Simulation #${i}: ${IELTS_LISTENING_TOPICS[topicIdx]}`,
      category: 'ielts_listening',
      exam: 'IELTS',
      questionsCount: 40,
      timeMinutes: 35,
      difficulty: 'Cambridge 19',
      topic: IELTS_LISTENING_TOPICS[topicIdx],
      badge: `Band 8.5 Audio ${volNum}`,
      attempts: 1100 + ((i * 61) % 3800),
      rating: 4.9,
    });
  }

  // 5. Cambridge IELTS Writing Separate DB: 400 Tests
  const ielts_writing: MockTestPackage[] = [];
  for (let i = 1; i <= 400; i++) {
    const volNum = 19 - (i % 4);
    ielts_writing.push({
      id: `ielts-writing-pkg-${i}`,
      testNumber: globalNumber++,
      title: `Cambridge IELTS ${volNum} Writing Task 1 & 2 Band 9.0 Drill #${i}`,
      category: 'ielts_writing',
      exam: 'IELTS',
      questionsCount: 15,
      timeMinutes: 45,
      difficulty: 'Extreme',
      topic: 'Academic Task 1 Data Overview, Task 2 Hedging, Inversion & C2 Cohesion',
      badge: 'Writing Band 9.0',
      attempts: 640 + ((i * 29) % 2100),
      rating: 4.95,
    });
  }

  // 6. CEFR Multilevel National Certificate Separate DB: 600 Tests
  const cefr: MockTestPackage[] = [];
  for (let i = 1; i <= 600; i++) {
    const topicIdx = (i - 1) % CEFR_MULTILEVEL_TOPICS.length;
    const levelBadge = i % 3 === 0 ? 'CEFR C1–C2' : 'CEFR B2–C1';
    cefr.push({
      id: `cefr-multilevel-pkg-${i}`,
      testNumber: globalNumber++,
      title: `CEFR Multilevel Official Exam #${i}: ${CEFR_MULTILEVEL_TOPICS[topicIdx]}`,
      category: 'cefr',
      exam: 'CEFR',
      questionsCount: 35,
      timeMinutes: 45,
      difficulty: 'C1–C2 Multilevel',
      topic: CEFR_MULTILEVEL_TOPICS[topicIdx],
      badge: levelBadge,
      attempts: 790 + ((i * 41) % 2600),
      rating: 4.9,
    });
  }

  // 7. TOEFL iBT Academic Certificate Separate DB: 400 Tests
  const toefl: MockTestPackage[] = [];
  for (let i = 1; i <= 400; i++) {
    const topicIdx = (i - 1) % TOEFL_IBT_TOPICS.length;
    toefl.push({
      id: `toefl-ibt-pkg-${i}`,
      testNumber: globalNumber++,
      title: `TOEFL iBT Academic Mock #${i}: ${TOEFL_IBT_TOPICS[topicIdx]}`,
      category: 'toefl',
      exam: 'TOEFL',
      questionsCount: 30,
      timeMinutes: 40,
      difficulty: 'TOEFL 110+',
      topic: TOEFL_IBT_TOPICS[topicIdx],
      badge: 'TOEFL iBT 115+',
      attempts: 680 + ((i * 37) % 2400),
      rating: 4.92,
    });
  }

  return { sat_math, sat_rw, ielts_reading, ielts_listening, ielts_writing, cefr, toefl };
}

let cachedSeparatedDBs: SeparatedTestDatabases | null = null;
let cachedAllPackages: MockTestPackage[] | null = null;

export function getSeparatedTestDatabases(): SeparatedTestDatabases {
  if (!cachedSeparatedDBs) {
    cachedSeparatedDBs = buildSeparatedTestDatabases();
  }
  return cachedSeparatedDBs;
}

export function getTestsByCertificateDatabase(category: MockTestCategory): MockTestPackage[] {
  return getSeparatedTestDatabases()[category];
}

// Per-plan proportional distribution across all 7 separated certificate databases
// Free = 500 | Plus = 1,500 | Pro = 4,000 | Premium = Full 6,200
const PLAN_TEST_CATEGORY_QUOTAS: Record<'free' | 'plus' | 'pro', Record<MockTestCategory, number>> = {
  free: {
    sat_math: 120,
    sat_rw: 120,
    ielts_reading: 80,
    ielts_listening: 65,
    ielts_writing: 35,
    cefr: 45,
    toefl: 35,
  },
  plus: {
    sat_math: 360,
    sat_rw: 360,
    ielts_reading: 240,
    ielts_listening: 195,
    ielts_writing: 100,
    cefr: 145,
    toefl: 100,
  },
  pro: {
    sat_math: 970,
    sat_rw: 970,
    ielts_reading: 645,
    ielts_listening: 515,
    ielts_writing: 260,
    cefr: 380,
    toefl: 260,
  },
};

export function getPlanBalancedSeparatedDatabases(
  planId: 'free' | 'plus' | 'pro' | 'premium'
): SeparatedTestDatabases {
  const full = getSeparatedTestDatabases();
  if (planId === 'premium') return full;
  const limits = PLAN_TEST_CATEGORY_QUOTAS[planId] || PLAN_TEST_CATEGORY_QUOTAS.free;
  return {
    sat_math: full.sat_math.slice(0, limits.sat_math),
    sat_rw: full.sat_rw.slice(0, limits.sat_rw),
    ielts_reading: full.ielts_reading.slice(0, limits.ielts_reading),
    ielts_listening: full.ielts_listening.slice(0, limits.ielts_listening),
    ielts_writing: full.ielts_writing.slice(0, limits.ielts_writing),
    cefr: full.cefr.slice(0, limits.cefr),
    toefl: full.toefl.slice(0, limits.toefl),
  };
}

export function getPlanBalancedTestCatalog(
  planId: 'free' | 'plus' | 'pro' | 'premium'
): MockTestPackage[] {
  const dbs = getPlanBalancedSeparatedDatabases(planId);
  return [
    ...dbs.sat_math,
    ...dbs.sat_rw,
    ...dbs.ielts_reading,
    ...dbs.ielts_listening,
    ...dbs.ielts_writing,
    ...dbs.cefr,
    ...dbs.toefl,
  ];
}

// 6,200 distinct mock tests across all separated certificate databases
export function getAll6200MockTestPackages(): MockTestPackage[] {
  if (!cachedAllPackages) {
    const dbs = getSeparatedTestDatabases();
    cachedAllPackages = [
      ...dbs.sat_math,
      ...dbs.sat_rw,
      ...dbs.ielts_reading,
      ...dbs.ielts_listening,
      ...dbs.ielts_writing,
      ...dbs.cefr,
      ...dbs.toefl,
    ];
  }
  return cachedAllPackages;
}

export const generateAll5200MockTestPackages = getAll6200MockTestPackages;
export const getAll5200MockTestPackages = getAll6200MockTestPackages;

function sortByDifficultyHardFirst(pool: Question[]): Question[] {
  const scoreDiff = (q: Question) => {
    const d = (q.difficulty || '').toLowerCase();
    if (d.includes('9.0') || d.includes('8.5') || d.includes('extreme') || d.includes('hard')) return 0;
    if (d.includes('8.0') || d.includes('7.5') || d.includes('advanced')) return 1;
    if (d.includes('medium') || d.includes('7.0')) return 2;
    return 3;
  };
  return [...pool].sort((a, b) => scoreDiff(a) - scoreDiff(b));
}

// Strictly isolated per-certificate question lookup (ZERO cross-contamination between SAT, IELTS, CEFR, TOEFL)
export function getQuestionsForPackage(pkg: MockTestPackage): Question[] {
  let basePool: Question[];
  if (pkg.category === 'sat_math') {
    const nonEasy = SAT_MATH_FULL_2026.filter((q) => (q.difficulty || '').toLowerCase() !== 'easy');
    basePool = [...CLEAN_HARD_SAT_MATH, ...sortByDifficultyHardFirst(nonEasy)];
  } else if (pkg.category === 'sat_rw') {
    const nonEasy = SAT_RW_FULL_2026.filter((q) => (q.difficulty || '').toLowerCase() !== 'easy');
    basePool = [...EXTREME_SAT_RW_ADDITIONS, ...sortByDifficultyHardFirst(nonEasy)];
  } else if (pkg.category === 'ielts_reading') {
    basePool = [...EXTREME_IELTS_READING_ADDITIONS, ...sortByDifficultyHardFirst(IELTS_READING_FULL_2026)];
  } else if (pkg.category === 'ielts_writing') {
    basePool = [...HARD_IELTS_WRITING_2026, ...IELTS_WRITING_FULL_2026];
  } else if (pkg.category === 'ielts_listening') {
    basePool = [...HARD_IELTS_LISTENING_ADDITIONS, ...sortByDifficultyHardFirst(IELTS_LISTENING_FULL_2026)];
  } else if (pkg.category === 'cefr') {
    basePool = [...CEFR_MULTILEVEL_POOL];
  } else {
    basePool = [...TOEFL_IBT_POOL];
  }

  const count = Math.min(pkg.questionsCount, basePool.length);
  const stride = pkg.exam === 'IELTS' ? 23 : pkg.exam === 'SAT' ? 7 : 11;
  const shift = ((pkg.testNumber - 1) * stride) % Math.max(1, basePool.length);
  const rotated: Question[] = [];

  for (let i = 0; i < count; i++) {
    const origQ = basePool[(shift + i) % basePool.length];
    rotated.push(
      shuffleQuestionChoices({
        ...origQ,
        id: `${pkg.id}-q-${i + 1}`,
        exam: pkg.exam,
        examSession: `${pkg.title}`,
        tags: [...(origQ.tags || []), pkg.topic, pkg.badge],
      })
    );
  }

  return rotated;
}
