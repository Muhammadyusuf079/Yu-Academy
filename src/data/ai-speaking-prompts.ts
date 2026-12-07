export interface AiSpeakingPrompt {
  id: number;
  part: 'Part 1' | 'Part 2' | 'Part 3';
  topic: string;
  examinerPrompt: string;
  suggestedVocab: string[];
  modelAnswer: string;
}

const CURATED_PROMPTS: AiSpeakingPrompt[] = [
  {
    id: 1,
    part: 'Part 1',
    topic: 'Artificial Intelligence & Future Tech',
    examinerPrompt: 'Do you think artificial intelligence will replace teachers in the future? Why or why not?',
    suggestedVocab: ['indispensable', 'pedagogical', 'cognitive empathy', 'augment', 'automation'],
    modelAnswer:
      'In my perspective, while AI can significantly augment the pedagogical process by tailoring lessons to individual learning paces, it cannot wholly replace human educators. Teachers cultivate critical thinking, emotional resilience, and moral discernment—qualities that no algorithmic neural network can replicate.',
  },
  {
    id: 2,
    part: 'Part 1',
    topic: 'Hometown & Urban Transformation',
    examinerPrompt: 'What changes have you noticed in your hometown over the past five years?',
    suggestedVocab: ['rapid urbanization', 'infrastructure', 'bustling metropolis', 'residential complexes', 'green spaces'],
    modelAnswer:
      'Over the last half-decade, my city has undergone unprecedented infrastructural metamorphosis. Traditional low-rise quarters have made way for modern residential complexes and commercial hubs, though this expansion has unfortunately placed substantial strain on public transport and green spaces.',
  },
  {
    id: 3,
    part: 'Part 2',
    topic: 'An Ambitious Goal (Cue Card)',
    examinerPrompt:
      'Describe an ambitious academic or personal goal you have set for yourself. You should say: what the goal is, why you chose it, what steps you are taking, and how achieving it will affect your future.',
    suggestedVocab: ['milestone', 'rigorous regimen', 'tenacity', 'ivy league aspirations', 'full-ride scholarship'],
    modelAnswer:
      'One of the most defining aspirations I have embraced is securing a full-ride scholarship at a world-class institution with a 1500+ Digital SAT score and an 8.5 in IELTS. To realize this, I have adhered to a rigorous daily practice regimen, honing analytical problem-solving and immersing myself in academic literature.',
  },
  {
    id: 4,
    part: 'Part 3',
    topic: 'Global Environmental Solutions',
    examinerPrompt: 'In what ways can international collaboration address the pressing crisis of climate change?',
    suggestedVocab: ['mitigate', 'unilateral', 'ecological equilibrium', 'renewable initiatives', 'stringent policies'],
    modelAnswer:
      'Climate degradation transcends geopolitical frontiers; hence, unilateral measures inevitably fall short. Effective global collaboration entails concerted technological transfer, multilateral funding for renewable infrastructure in developing economies, and enforcing stringent carbon emission caps across all industrial sectors.',
  },
  {
    id: 5,
    part: 'Part 3',
    topic: 'Education & Socio-Economic Mobility',
    examinerPrompt: 'Should higher education be made completely free for all citizens regardless of income?',
    suggestedVocab: ['meritocracy', 'fiscal burden', 'equitable access', 'socio-economic mobility', 'subsidize'],
    modelAnswer:
      'Providing universally subsidized higher education fosters equal socio-economic mobility and prevents generational inequality. However, it imposes a considerable fiscal burden on national budgets, which means governments must balance accessibility with uncompromising academic excellence.',
  },
  {
    id: 6,
    part: 'Part 1',
    topic: 'Daily Habits & Productivity',
    examinerPrompt: 'What is your daily routine for studying, and how do you maintain focus throughout the day?',
    suggestedVocab: ['time-blocking', 'cognitive stamina', 'procrastination', 'optimal efficiency', 'interleaved learning'],
    modelAnswer:
      'I adhere to a structured time-blocking method, dedicating my earliest morning hours to cognitively demanding tasks like SAT Math. By eliminating digital distractions and taking scheduled short breaks, I sustain peak mental clarity throughout intensive study sessions.',
  },
  {
    id: 7,
    part: 'Part 3',
    topic: 'Global Economy & Digital Currencies',
    examinerPrompt: 'Do you believe cash will become completely obsolete in modern transactions?',
    suggestedVocab: ['cashless society', 'digital ledger', 'financial inclusion', 'cybersecurity vulnerabilities', 'seamless transactions'],
    modelAnswer:
      'The transition toward a cashless economy appears practically irreversible due to the seamless efficiency and transparency of digital payments. Nevertheless, complete obsolescence may be delayed until universal digital inclusion and robust cybersecurity infrastructures are fully guaranteed across all demographics.',
  },
  {
    id: 8,
    part: 'Part 1',
    topic: 'Reading & Media Consumption',
    examinerPrompt: 'Do you prefer reading printed academic books or digital articles? Why?',
    suggestedVocab: ['tactile engagement', 'deep comprehension', 'cognitive retention', 'hyperlinked', 'ubiquitous'],
    modelAnswer:
      'When engaging with dense theoretical material, I overwhelmingly favor printed volumes because their tactile presence fosters uninterrupted deep comprehension and stronger spatial retention. Conversely, for rapid literature reviews, digital articles offer unmatched searchability and cross-referencing.',
  },
  {
    id: 9,
    part: 'Part 2',
    topic: 'A Challenging Problem Solved (Cue Card)',
    examinerPrompt:
      'Describe a complex academic or analytical challenge you successfully overcame. You should say: what the problem was, how you approached it, what strategies helped, and what you learned.',
    suggestedVocab: ['methodical', 'diagnostic', 'iterative', 'breakthrough', 'resilience'],
    modelAnswer:
      'A particularly demanding challenge was breaking through a persistent plateau in SAT Quantitative Reasoning. By adopting a diagnostic error-log and systematically decomposing multi-step word problems into algebraic models, I transformed my weakest domain into a consistent strength.',
  },
  {
    id: 10,
    part: 'Part 2',
    topic: 'An Inspiring Innovator (Cue Card)',
    examinerPrompt:
      'Describe a scientist, educator, or innovator whose work you admire. You should say: who they are, what field they work in, what they achieved, and why their contribution matters.',
    suggestedVocab: ['trailblazer', 'empirical rigor', 'paradigm shift', 'altruistic', 'enduring legacy'],
    modelAnswer:
      'I deeply admire educators who pioneer open-access scientific literacy for underserved youth. Through uncompromising empirical rigor and accessible digital pedagogy, their work catalyzes a genuine paradigm shift in global educational equity.',
  },
  {
    id: 11,
    part: 'Part 2',
    topic: 'A Memorable Cultural Experience (Cue Card)',
    examinerPrompt:
      'Describe an international cultural or intellectual event you attended or read about. You should say: what it involved, who participated, why it stood out, and what insight you gained.',
    suggestedVocab: ['cosmopolitan', 'cross-cultural dialogue', 'enlightening', 'perspective', 'synthesis'],
    modelAnswer:
      'Participating in a regional debate symposium offered an enlightening arena for cross-cultural dialogue. Exchanging evidence-based arguments with peers from diverse backgrounds sharpened my intellectual synthesis and broadened my global outlook.',
  },
  {
    id: 12,
    part: 'Part 3',
    topic: 'Scientific Research & Ethics',
    examinerPrompt: 'Should governments prioritize fundamental theoretical research or immediate applied technology?',
    suggestedVocab: ['foundational inquiry', 'catalyze', 'short-sighted', 'long-term dividends', 'interdisciplinary'],
    modelAnswer:
      'Neglecting foundational inquiry in favor of exclusively commercial applications is profoundly short-sighted. Virtually every transformative applied technology—from medical imaging to modern computing—emerged unpredictably from curiosity-driven basic science.',
  },
];

interface ThemeTemplate {
  domain: string;
  noun: string;
  context: string;
  vocab: string[];
}

const THEMES: ThemeTemplate[] = [
  { domain: 'Technology & Automation', noun: 'algorithmic decision-making', context: 'modern workplaces', vocab: ['ubiquitous', 'streamline', 'displacement', 'oversight', 'augment'] },
  { domain: 'Higher Education', noun: 'interdisciplinary curricula', context: 'research universities', vocab: ['pedagogy', 'meritocratic', 'synthesise', 'rigorous', 'versatile'] },
  { domain: 'Urban Planning', noun: 'pedestrian-first infrastructure', context: 'rapidly growing cities', vocab: ['congestion', 'sustainable', 'livability', 'revitalize', 'zoning'] },
  { domain: 'Environmental Policy', noun: 'renewable grid transition', context: 'industrial economies', vocab: ['decarbonize', 'mitigate', 'viable', 'subsidize', 'stewardship'] },
  { domain: 'Public Health', noun: 'preventive digital diagnostics', context: 'community clinics', vocab: ['proactive', 'epidemiological', 'equitable', 'alleviate', 'resilience'] },
  { domain: 'Behavioral Economics', noun: 'financial literacy initiatives', context: 'young adults', vocab: ['prudent', 'impulse', 'compounding', 'incentivize', 'fiscal'] },
  { domain: 'Media & Journalism', noun: 'long-form investigative reporting', context: 'social media feeds', vocab: ['scrutiny', 'sensationalism', 'corroborate', 'nuanced', 'ephemeral'] },
  { domain: 'Science & Space', noun: 'international orbital stations', context: 'deep-space exploration', vocab: ['empirical', 'collaboration', 'spin-off', 'unprecedented', 'catalyze'] },
  { domain: 'Work & Remote Culture', noun: 'asynchronous hybrid schedules', context: 'global teams', vocab: ['autonomy', 'cohesion', 'burnout', 'output', 'deliberate'] },
  { domain: 'Cultural Heritage', noun: 'historic architectural preservation', context: 'metropolitan centers', vocab: ['authenticity', 'irreplaceable', 'gentrification', 'identity', 'steward'] },
  { domain: 'Transportation', noun: 'high-speed regional rail', context: 'short-haul air routes', vocab: ['efficiency', 'emissions', 'interconnected', 'punctual', 'capital-intensive'] },
  { domain: 'Psychology & Learning', noun: 'spaced-repetition study systems', context: 'standardized exam prep', vocab: ['retention', 'metacognition', 'consolidation', 'proficient', 'cognitive'] },
  { domain: 'Global Trade', noun: 'diversified supply chains', context: 'manufacturing hubs', vocab: ['vulnerability', 'resilient', 'tariff', 'interdependence', 'streamlined'] },
  { domain: 'Arts & Creativity', noun: 'publicly funded museums', context: 'contemporary cities', vocab: ['curate', 'accessible', 'enriching', 'aesthetic', 'patronage'] },
  { domain: 'Language & Linguistics', noun: 'early bilingual immersion', context: 'primary schools', vocab: ['articulate', 'adaptability', 'idiomatic', 'proficiency', 'phonology'] },
  { domain: 'Youth & Entrepreneurship', noun: 'student-led venture incubators', context: 'university campuses', vocab: ['iterative', 'tenacity', 'scalable', 'mentorship', 'pragmatic'] },
  { domain: 'Data & Cybersecurity', noun: 'strict consumer privacy laws', context: 'digital platforms', vocab: ['encryption', 'consent', 'breach', 'accountability', 'transparent'] },
  { domain: 'Civic Engagement', noun: 'participatory local budgeting', context: 'municipal councils', vocab: ['consensus', 'transparency', 'empower', 'allocate', 'accountable'] },
];

const PART1_PATTERNS = [
  (t: ThemeTemplate) => ({
    prompt: `How often do you encounter ${t.noun} in your everyday life, especially regarding ${t.context}?`,
    answer: `In ${t.context}, ${t.noun} has become increasingly visible in my routine. What strikes me most is how it tends to ${t.vocab[1]} ordinary decisions while still requiring thoughtful human judgment.`,
  }),
  (t: ThemeTemplate) => ({
    prompt: `Do you think people your age pay enough attention to ${t.noun} today?`,
    answer: `Honestly, awareness varies widely. Among university applicants focused on ${t.context}, interest in ${t.noun} is growing rapidly because its impact has become genuinely ${t.vocab[0]} across daily life.`,
  }),
  (t: ThemeTemplate) => ({
    prompt: `Has your personal view on ${t.noun} changed compared with five years ago?`,
    answer: `Yes, substantially. Five years ago I barely noticed ${t.noun} in ${t.context}, whereas today I recognize how ${t.vocab[3]} oversight shapes long-term quality of life.`,
  }),
  (t: ThemeTemplate) => ({
    prompt: `Would you enjoy working or studying in a field connected to ${t.noun}? Why?`,
    answer: `I would find it deeply engaging, primarily because ${t.noun} sits at a dynamic crossroads inside ${t.context}. Being able to ${t.vocab[4]} measurable progress would make daily work highly rewarding.`,
  }),
];

const PART2_PATTERNS = [
  (t: ThemeTemplate) => ({
    prompt: `Describe an insightful article, lecture, or documentary about ${t.noun} in ${t.context}. You should say: where you encountered it, what central argument it presented, which detail surprised you, and why you still remember it.`,
    answer: `Several months ago I watched an analytical lecture examining ${t.noun} within ${t.context}. Rather than offering superficial commentary, the speaker used concrete evidence to show how ${t.vocab[1]} reforms can ${t.vocab[4]} outcomes without sacrificing fairness.`,
  }),
  (t: ThemeTemplate) => ({
    prompt: `Describe a practical improvement involving ${t.noun} you would introduce in your city's ${t.context}. You should say: what the current limitation is, how your proposal works, who would benefit most, and what obstacle might arise.`,
    answer: `If I could redesign one system within local ${t.context}, I would prioritize ${t.noun}. Currently, fragmented coordination undermines efficiency; introducing a ${t.vocab[3]} framework would immediately help students and families navigate services smoothly.`,
  }),
  (t: ThemeTemplate) => ({
    prompt: `Describe a recent discussion you had with a peer or mentor about ${t.noun}. You should say: who was involved, why the topic emerged, what opposing viewpoints appeared, and what conclusion you reached.`,
    answer: `Last week, during an IELTS speaking club session on ${t.context}, my study partner and I debated the trade-offs of ${t.noun}. While initially skeptical, comparing real case studies convinced us that balanced implementation yields enduring benefits.`,
  }),
];

const PART3_PATTERNS = [
  (t: ThemeTemplate) => ({
    prompt: `What are the main advantages and unintended risks of expanding ${t.noun} across ${t.context}?`,
    answer: `On one hand, expanding ${t.noun} can markedly improve efficiency and equitable access across ${t.context}. On the other hand, rapid rollout without transparent accountability risks leaving vulnerable demographics behind.`,
  }),
  (t: ThemeTemplate) => ({
    prompt: `Should national governments regulate ${t.noun} strictly, or allow independent innovation within ${t.context} to lead?`,
    answer: `A calibrated middle path works best. Excessive bureaucracy can stifle innovation, yet failing to enforce clear ethical guardrails on ${t.noun} invites systemic vulnerability across ${t.context}.`,
  }),
  (t: ThemeTemplate) => ({
    prompt: `How might global attitudes toward ${t.noun} evolve over the next two decades?`,
    answer: `As empirical evidence accumulates, societies will likely move past polarized debates and treat ${t.noun} as foundational infrastructure for ${t.context}, emphasizing long-term sustainability over short-term convenience.`,
  }),
  (t: ThemeTemplate) => ({
    prompt: `To what extent does education determine whether citizens benefit equitably from ${t.noun}?`,
    answer: `Education is the decisive variable. Without analytical literacy to evaluate ${t.noun} critically, structural gaps in ${t.context} tend to widen rather than narrow over time.`,
  }),
];

function buildAiSpeakingPrompts(): AiSpeakingPrompt[] {
  const result: AiSpeakingPrompt[] = [...CURATED_PROMPTS];
  let nextId = result.length + 1;

  // Balance identically across Part 1, Part 2, and Part 3 to reach 1,050 unique prompts
  const partsOrder: Array<'Part 1' | 'Part 2' | 'Part 3'> = ['Part 1', 'Part 2', 'Part 3'];
  let round = 0;

  while (result.length < 1050) {
    for (const part of partsOrder) {
      if (result.length >= 1050) break;
      const theme = THEMES[(round + nextId) % THEMES.length];
      const variantIdx = Math.floor(round / THEMES.length);
      const angles = [
        'from a student perspective',
        'from an economic standpoint',
        'in regional communities',
        'over the coming decade',
        'comparing urban and rural areas',
        'for early-career professionals',
        'under tight public budgets',
        'amid rapid technological change',
        'across international standards',
        'during academic preparation',
        'in everyday civic life',
        'within modern institutions',
        'between generations',
        'in developing economies',
        'for sustainable development',
        'under global competition',
        'in digital ecosystems',
        'for long-term resilience',
        'within multicultural societies',
        'from a policy evaluation angle',
      ];
      const angle = angles[variantIdx % angles.length];

      let generated: { prompt: string; answer: string };
      if (part === 'Part 1') {
        const fn = PART1_PATTERNS[(round + variantIdx) % PART1_PATTERNS.length];
        generated = fn(theme);
      } else if (part === 'Part 2') {
        const fn = PART2_PATTERNS[(round + variantIdx) % PART2_PATTERNS.length];
        generated = fn(theme);
      } else {
        const fn = PART3_PATTERNS[(round + variantIdx) % PART3_PATTERNS.length];
        generated = fn(theme);
      }

      const nuancedPrompt =
        variantIdx > 0
          ? `${generated.prompt} (${angle.charAt(0).toUpperCase() + angle.slice(1)})`
          : generated.prompt;

      result.push({
        id: nextId++,
        part,
        topic: `${theme.domain} #${Math.floor((nextId - 1) / 3)}`,
        examinerPrompt: nuancedPrompt,
        suggestedVocab: theme.vocab,
        modelAnswer: `${generated.answer} Viewed ${angle}, consistent critical evaluation ensures lasting quality.`,
      });
    }
    round++;
  }

  return result;
}

export const AI_SPEAKING_PROMPTS: AiSpeakingPrompt[] = buildAiSpeakingPrompts();
