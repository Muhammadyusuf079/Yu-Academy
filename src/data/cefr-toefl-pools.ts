import { Question } from '@/types';

const CEFR_CORE_QUESTIONS: Question[] = [
  {
    id: 'cefr-q-1',
    exam: 'CEFR',
    section: 'CEFR Use of English & Grammar',
    difficulty: 'C1 Advanced',
    stimulus: 'CEFR National Multilevel Certificate — Grammar & Clause Transformation (Part 2):',
    question: 'Hardly _______ the auditorium when the keynote speaker began addressing the scholarship finalists.',
    options: [
      'had the delegates entered',
      'the delegates had entered',
      'did the delegates entered',
      'have entered the delegates',
    ],
    correctIndex: 0,
    explanation: 'Negative adverbials placed at the beginning of a sentence ("Hardly... when", "Scarcely... when") require subject-auxiliary inversion in Past Perfect: "Hardly had the delegates entered...".',
    tags: ['CEFR C1', 'Inversion', 'Multilevel Grammar'],
  },
  {
    id: 'cefr-q-2',
    exam: 'CEFR',
    section: 'CEFR Lexical Resource & Collocation',
    difficulty: 'C1 Advanced',
    stimulus: 'CEFR National Multilevel Certificate — Lexical Precision in Academic Context:',
    question: 'Although the committee appreciated her ambition, they warned that such an overly _______ schedule could compromise research accuracy.',
    options: [
      'ambitious yet feasible',
      'stringent and unforgiving',
      'complacent and trivial',
      'sporadic and negligible',
    ],
    correctIndex: 1,
    explanation: '"Stringent and unforgiving" captures a schedule so strict and demanding that it risks errors ("compromise research accuracy").',
    tags: ['CEFR C1', 'Lexis', 'Academic Context'],
  },
  {
    id: 'cefr-q-3',
    exam: 'CEFR',
    section: 'CEFR B2 Upper-Intermediate Grammar',
    difficulty: 'B2 Vantage',
    stimulus: 'CEFR B2 Listening & Structural Accuracy Practice:',
    question: 'Had the municipal council invested earlier in flood barriers, the autumn storm _______ widespread infrastructural damage.',
    options: [
      'would not cause',
      'will not have caused',
      'would not have caused',
      'had not caused',
    ],
    correctIndex: 2,
    explanation: 'Inverted Third Conditional ("Had + S + V3") describes an unreal past situation and requires "would (not) have + past participle" in the main clause.',
    tags: ['CEFR B2', 'Third Conditional', 'Multilevel Grammar'],
  },
  {
    id: 'cefr-q-4',
    exam: 'CEFR',
    section: 'CEFR Reading Comprehension (C1)',
    difficulty: 'C1 Advanced',
    stimulus: 'Passage Excerpt: Recent urban forestry studies across Tashkent and Samarkand indicate that drought-tolerant indigenous plane trees lower street-level thermal stress by up to 4.2°C while requiring less irrigation than imported ornamental species.',
    question: 'According to the passage, what makes indigenous plane trees advantageous for regional urban planning?',
    options: [
      'They eliminate all summer heat without any watering.',
      'They deliver stronger street cooling with lower water consumption than non-native ornamentals.',
      'They grow twice as fast as every imported tree species.',
      'They only survive in cold mountainous climates.',
    ],
    correctIndex: 1,
    explanation: 'The text explicitly highlights two combined benefits: reducing street-level thermal stress (by up to 4.2°C) while needing less irrigation than imported ornamental species.',
    tags: ['CEFR C1', 'Reading Comprehension', 'Environment'],
  },
  {
    id: 'cefr-q-5',
    exam: 'CEFR',
    section: 'CEFR C2 Proficiency Discourse',
    difficulty: 'C2 Mastery',
    stimulus: 'CEFR C2 Mastery — Subjunctive & Formal Register:',
    question: 'The dean insisted that every fellowship applicant _______ an original portfolio prior to Friday’s deadline.',
    options: [
      'submits',
      'submitted',
      'submit',
      'would submit',
    ],
    correctIndex: 2,
    explanation: 'Verbs of demand/recommendation ("insist that", "recommend that", "stipulate that") take the mandative subjunctive (bare infinitive: "submit").',
    tags: ['CEFR C2', 'Subjunctive', 'Formal Writing'],
  },
  {
    id: 'cefr-q-6',
    exam: 'CEFR',
    section: 'CEFR B2–C1 Word Formation',
    difficulty: 'B2 Vantage',
    stimulus: 'Select the grammatically accurate derivative to complete the academic statement:',
    question: 'The professor’s explanation was remarkably _______, enabling even first-year students to grasp quantum interference.',
    options: [
      'lucid',
      'lucidity',
      'lucidly',
      'elucidate',
    ],
    correctIndex: 0,
    explanation: 'After the linking verb "was" + adverb "remarkably", a predicative adjective ("lucid", meaning clear and easy to understand) is required.',
    tags: ['CEFR B2', 'Word Formation', 'Adjectives'],
  },
];

const CEFR_SCENARIOS = [
  { level: 'B1 Intermediate', diff: 'B1', topic: 'Relative Clauses & Passive Voice', prep: 'in which', aux: 'was rigorously evaluated', clue: 'formal passive precision in scientific reports' },
  { level: 'B2 Vantage', diff: 'B2', topic: 'Mixed Conditionals & Modals', prep: 'provided that', aux: 'might have succeeded', clue: 'past hypothesis affecting present outcome' },
  { level: 'C1 Advanced', diff: 'C1', topic: 'Cleft Sentences & Inversion', prep: 'Not only did', aux: 'catalyze measurable reforms', clue: 'emphatic fronting requires do-support inversion' },
  { level: 'C2 Proficiency', diff: 'C2', topic: 'Nuanced Conjunctions & Register', prep: 'Notwithstanding', aux: 'substantiated prior findings', clue: 'formal concessive preposition followed by noun phrase' },
];

const TOEFL_CORE_QUESTIONS: Question[] = [
  {
    id: 'toefl-q-1',
    exam: 'TOEFL',
    section: 'TOEFL iBT Academic Reading',
    difficulty: 'TOEFL 110+ Hard',
    stimulus: 'Paleoclimatology Passage: Ice-core samples extracted from Antarctica preserve microscopic air bubbles trapped centuries ago, allowing atmospheric physicists to reconstruct ancient carbon-dioxide concentrations alongside deuterium isotope ratios.',
    question: 'The word "reconstruct" in the passage is closest in meaning to:',
    options: [
      'physically rebuild a melting glacier',
      'accurately deduce and model historical conditions',
      'disregard outdated climate theories',
      'artificially compress atmospheric gases',
    ],
    correctIndex: 1,
    explanation: 'In scientific passages, "reconstruct" means piecing together evidence (air bubbles and isotopes) to model and understand historical climate states.',
    tags: ['TOEFL iBT', 'Vocabulary in Context', 'Paleoclimatology'],
  },
  {
    id: 'toefl-q-2',
    exam: 'TOEFL',
    section: 'TOEFL iBT Rhetorical Purpose',
    difficulty: 'TOEFL 110+ Hard',
    stimulus: 'Biology Lecture Excerpt: Deep-sea hydrothermal vents support thriving ecosystems without sunlight. Unlike surface food webs anchored by photosynthesis, vent bacteria oxidize hydrogen sulfide through chemosynthesis to nourish giant tube worms.',
    question: 'Why does the author mention "surface food webs anchored by photosynthesis"?',
    options: [
      'To contrast conventional sunlight-driven ecosystems with chemosynthetic vent life',
      'To prove that tube worms migrate to shallow coral reefs',
      'To argue that photosynthesis occurs faster underwater',
      'To demonstrate that hydrogen sulfide destroys plankton',
    ],
    correctIndex: 0,
    explanation: 'The phrase "Unlike surface food webs..." directly establishes a contrast highlighting how hydrothermal vent communities thrive independently of sunlight.',
    tags: ['TOEFL iBT', 'Rhetorical Purpose', 'Marine Biology'],
  },
  {
    id: 'toefl-q-3',
    exam: 'TOEFL',
    section: 'TOEFL iBT Sentence Simplification',
    difficulty: 'TOEFL 115+ Extreme',
    stimulus: 'Original Sentence: "While early Roman aqueduct engineers lacked modern hydraulic calculus, their empirical mastery of gradual gradient slopes ensured uninterrupted gravity-fed water delivery across rugged valleys."',
    question: 'Which sentence best expresses the essential information in the highlighted sentence?',
    options: [
      'Roman engineers invented modern calculus to pump water uphill across valleys.',
      'Even without modern hydraulic formulas, Roman builders delivered steady water using precise gentle slopes.',
      'Gravity prevented Roman aqueducts from functioning in mountainous areas.',
      'Modern aqueducts rely less on gravity than ancient Roman stone channels did.',
    ],
    correctIndex: 1,
    explanation: 'Option B preserves both key ideas: the absence of modern calculus ("While... lacked") and the practical mastery of gentle gradients enabling reliable gravity-fed water flow.',
    tags: ['TOEFL iBT', 'Paraphrase', 'Engineering History'],
  },
  {
    id: 'toefl-q-4',
    exam: 'TOEFL',
    section: 'TOEFL iBT Inference',
    difficulty: 'TOEFL 110+ Hard',
    stimulus: 'Linguistics Passage: When isolated island communities maintain frequent maritime trade, their dialects assimilate loanwords quickly while preserving archaic syntactic word orders resistant to casual borrowing.',
    question: 'What can be inferred about the vocabulary vs. grammar of maritime island dialects?',
    options: [
      'Vocabulary adopts external influences more readily than core grammatical word order.',
      'Trade inevitably erases all native syntactic rules within one generation.',
      'Island dialects avoid borrowing any maritime terms.',
      'Grammatical structures change faster than nouns and adjectives.',
    ],
    correctIndex: 0,
    explanation: 'Because dialects "assimilate loanwords quickly" (vocabulary) yet remain "resistant" in syntactic word order (grammar), lexical borrowing happens more readily than syntactic change.',
    tags: ['TOEFL iBT', 'Inference', 'Historical Linguistics'],
  },
];

function buildExpandedCefrPool(): Question[] {
  const pool: Question[] = [...CEFR_CORE_QUESTIONS];
  const subjects = [
    'architectural acoustics',
    'bilingual pedagogy',
    'sustainable hydrology',
    'computational linguistics',
    'renewable microgrids',
    'cognitive psychology',
    'historical cartography',
    'bio-inspired robotics',
    'epidemiological modeling',
    'economic institutionalism',
  ];

  for (let i = 0; i < 60; i++) {
    const sc = CEFR_SCENARIOS[i % CEFR_SCENARIOS.length];
    const subj = subjects[i % subjects.length];
    const num = i + 1;

    pool.push({
      id: `cefr-multilevel-q-${num}`,
      exam: 'CEFR',
      section: `CEFR ${sc.level} Reading & Use of English`,
      difficulty: sc.level,
      stimulus: `CEFR National Certificate Practice #${num} (${sc.topic}): In recent studies of ${subj}, researchers found that coherent methodology depends on ${sc.clue}.`,
      question: `Choose the most accurate ${sc.diff} structural completion for the academic report on ${subj}:`,
      options: [
        `${sc.prep} the consortium ${sc.aux}`,
        `despite of the fact that ${subj} fail`,
        `because although ${subj} is been tested`,
        `notwithstanding with how quickly did it`,
      ],
      correctIndex: 0,
      explanation: `Option A demonstrates proper ${sc.level} syntax (${sc.topic}): "${sc.prep} ... ${sc.aux}", whereas the distractors contain ungrammatical prepositions or faulty inversion.`,
      tags: ['CEFR', sc.diff, sc.topic],
    });
  }
  return pool;
}

function buildExpandedToeflPool(): Question[] {
  const pool: Question[] = [...TOEFL_CORE_QUESTIONS];
  const disciplines = [
    { area: 'Astrophysics', focus: 'gravitational lensing around distant galaxy clusters', insight: 'magnifies faint early-universe galaxies without additional telescope optics' },
    { area: 'Botany', focus: 'mycorrhizal fungal networks beneath temperate forests', insight: 'facilitate carbon and phosphorus exchange between mature and shaded saplings' },
    { area: 'Archaeology', focus: 'obsidian hydration-rind dating across volcanic settlements', insight: 'helps specialists establish relative chronologies where radiocarbon samples decay' },
    { area: 'Behavioral Economics', focus: 'default-option architecture in retirement savings enrollment', insight: 'substantially increases participation while preserving individual freedom of choice' },
    { area: 'Geology', focus: 'subduction-zone tectonic stress accumulation', insight: 'explains why seismic gaps often precede high-magnitude coastal tremors' },
    { area: 'Art History', focus: 'ultramarine lapis lazuli pigment trade along Venetian routes', insight: 'illustrates how mineral scarcity shaped Renaissance patronage hierarchy' },
  ];

  for (let i = 0; i < 60; i++) {
    const d = disciplines[i % disciplines.length];
    const num = i + 1;
    pool.push({
      id: `toefl-ibt-q-${num}`,
      exam: 'TOEFL',
      section: `TOEFL iBT Reading — ${d.area}`,
      difficulty: i % 2 === 0 ? 'TOEFL 110+ Hard' : 'TOEFL 100–115 Standard',
      stimulus: `Academic Passage #${num} (${d.area}): Contemporary research into ${d.focus} demonstrates that this mechanism ${d.insight}. Consequently, scholars have revised prior models that overlooked indirect systemic feedback.`,
      question: `According to the passage, why have researchers revised earlier models of ${d.area.toLowerCase()}?`,
      options: [
        `Earlier frameworks underestimated how ${d.focus} ${d.insight}.`,
        `New laboratory laws banned observational studies of ${d.area.toLowerCase()}.`,
        `The mechanism operates only when systemic feedback is completely absent.`,
        `Scholars abandoned empirical measurements in favor of speculative guesswork.`,
      ],
      correctIndex: 0,
      explanation: `The passage directly states that researchers revised prior models after finding that ${d.focus} ${d.insight}, revealing systemic feedback previously overlooked.`,
      tags: ['TOEFL iBT', d.area, 'Factual Information'],
    });
  }
  return pool;
}

export const CEFR_MULTILEVEL_POOL: Question[] = buildExpandedCefrPool();
export const TOEFL_IBT_POOL: Question[] = buildExpandedToeflPool();
