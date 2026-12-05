'use client';

import React, { useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { Flame, CheckCircle2, XCircle, Sparkles, Zap, Shuffle } from 'lucide-react';
import { sound } from '@/lib/sound';
import { useGamification } from '@/lib/xp-store';
import { useLanguage } from '@/lib/i18n';

interface RawChallenge {
  id: number;
  exam: string;
  topic: string;
  difficulty: string;
  question: string;
  correctAnswer: string;
  wrongAnswers: [string, string, string];
  explanation: string;
}

const HARD_CHALLENGES_BANK: RawChallenge[] = [
  {
    id: 1,
    exam: 'Digital SAT Math (Hard Module 2)',
    topic: 'Algebra: Perpendicular Lines & Intercepts',
    difficulty: 'Hard (780–800 Band)',
    question: 'A line in the xy-plane passes through the point (2, 5) and is perpendicular to the line 3x - 4y = 12. What is the y-intercept of this perpendicular line?',
    correctAnswer: 'y-intercept = 23/3',
    wrongAnswers: ['y-intercept = 11/3', 'y-intercept = -4/3', 'y-intercept = 19/4'],
    explanation: '1. The line 3x - 4y = 12 in slope-intercept form is y = (3/4)x - 3, so its slope is m₁ = 3/4. 2. The perpendicular slope is the negative reciprocal: m₂ = -4/3. 3. Using point-slope form with (2, 5): y - 5 = (-4/3)(x - 2) => y = (-4/3)x + 8/3 + 15/3 = (-4/3)x + 23/3. The y-intercept is 23/3.',
  },
  {
    id: 2,
    exam: 'Digital SAT Math (Hard Module 2)',
    topic: 'Advanced Math: Nonlinear Systems & Discriminants',
    difficulty: 'Hard (780–800 Band)',
    question: 'In the system of equations y = 2x² - kx + 8 and y = 4x - 10, the system has exactly one real solution. If k > 0, what is the value of k?',
    correctAnswer: 'k = 8',
    wrongAnswers: ['k = 12', 'k = 6', 'k = 16'],
    explanation: 'Set 2x² - kx + 8 = 4x - 10 => 2x² - (k + 4)x + 18 = 0. For exactly one real solution, discriminant Δ = 0: b² - 4ac = (k + 4)² - 4(2)(18) = 0 => (k + 4)² - 144 = 0 => k + 4 = ±12. Since k > 0, k + 4 = 12 => k = 8.',
  },
  {
    id: 3,
    exam: 'Cambridge IELTS Academic Reading',
    topic: 'Passage 3: Neurobiology & Cognitive Synthesis',
    difficulty: 'Band 8.5–9.0 Level',
    question: 'According to current cognitive neuroimaging research, which statement accurately synthesizes the relationship between the Default Mode Network (DMN) and task-positive attention networks?',
    correctAnswer: 'They demonstrate an anticorrelated dynamic, where suppression of the DMN is indispensable for sustained outward focus.',
    wrongAnswers: [
      'They operate synchronously at all cognitive junctures to amplify sensory throughput.',
      'The DMN completely ceases electrical oscillation whenever auditory stimuli exceed 60 dB.',
      'Task-positive networks exclusively originate within the occipital lobe during memory consolidation.'
    ],
    explanation: 'Empirical fMRI paradigms confirm that the Default Mode Network and task-positive dorsal attention networks exhibit intrinsic anticorrelation: active task engagement requires concurrent downregulation of default mode activity.',
  },
  {
    id: 4,
    exam: 'Digital SAT Reading & Writing (Hard)',
    topic: 'Vocabulary in Context & Rhetorical Shift',
    difficulty: 'Hard (750–800 Band)',
    question: 'While the archival manuscript appeared outwardly disorganized to casual observers, closer forensic paleography revealed an extraordinarily ________ internal structure, where every cross-reference was mathematically calibrated.',
    correctAnswer: 'fastidious',
    wrongAnswers: ['ephemeral', 'mercurial', 'gratuitous'],
    explanation: '"Fastidious" means showing great attention to detail, very careful and precise. The sentence contrasts outward disorganization with a mathematically calibrated internal structure.',
  },
  {
    id: 5,
    exam: 'Digital SAT Math (Hard Module 2)',
    topic: 'Geometry & Trigonometry: Circle Sector & Radian Measure',
    difficulty: 'Hard (780–800 Band)',
    question: 'A circle with radius 12 has an arc with central angle θ radians. If the area of the sector formed by this angle is 48π, what is the perimeter of this sector?',
    correctAnswer: '24 + 8π',
    wrongAnswers: ['24 + 4π', '12 + 8π', '48 + 4π'],
    explanation: 'Sector area = (1/2)r²θ = (1/2)(144)θ = 72θ. Given area is 48π: 72θ = 48π => θ = 2π/3 radians. Arc length s = rθ = 12(2π/3) = 8π. The perimeter of the sector includes two radii and the arc: P = 2r + s = 2(12) + 8π = 24 + 8π.',
  },
  {
    id: 6,
    exam: 'Cambridge IELTS Academic Reading',
    topic: 'True / False / Not Given Mastery',
    difficulty: 'Band 8.5–9.0 Level',
    question: 'Text: "Although solar photovoltaic costs plunged by 89% between 2010 and 2024, transmission grid bottlenecks have hindered their capacity factor in landlocked territories." Statement: Transmission limitations have prevented landlocked regions from realizing the complete energetic yield of cheaper solar arrays.',
    correctAnswer: 'TRUE',
    wrongAnswers: ['FALSE', 'NOT GIVEN', 'CANNOT BE DETERMINED'],
    explanation: 'The statement directly paraphrases the text: "grid bottlenecks have hindered their capacity factor in landlocked territories" matches "prevented landlocked regions from realizing the complete energetic yield". Therefore, the answer is TRUE.',
  },
  {
    id: 7,
    exam: 'Digital SAT Math (Hard Module 2)',
    topic: 'Advanced Algebra: Exponential Decay & Half-Life',
    difficulty: 'Hard (780–800 Band)',
    question: 'A radioactive isotope decays according to M(t) = M₀ · (1/2)^(t / 45), where t is in hours. If after 135 hours there are 12.5 grams remaining, what was the initial mass M₀ in grams?',
    correctAnswer: '100 grams',
    wrongAnswers: ['50 grams', '200 grams', '80 grams'],
    explanation: 'At t = 135 hours: t / 45 = 135 / 45 = 3 half-lives. So M(135) = M₀ · (1/2)³ = M₀ / 8. Given M(135) = 12.5 grams: M₀ / 8 = 12.5 => M₀ = 12.5 × 8 = 100 grams.',
  },
];

export default function DailyChallenge() {
  const { tx } = useLanguage();
  const { streak, addXP, quota, dailyChallengesUsed, recordDailyChallengeUsage } = useGamification();
  const isDailyLimitReached = !quota.fullAccess && dailyChallengesUsed >= quota.maxDailyChallenges;

  // Pick question based on day or cycle
  const [questionSeed, setQuestionSeed] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  // Initialize seed on mount
  useEffect(() => {
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    setQuestionSeed(dayOfYear);
  }, []);

  // Prepare randomized options with shuffled letters
  const activeChallenge = useMemo(() => {
    const raw = HARD_CHALLENGES_BANK[questionSeed % HARD_CHALLENGES_BANK.length];
    
    // Create pool of 4 options
    const allOptions = [
      { text: raw.correctAnswer, isCorrect: true },
      { text: raw.wrongAnswers[0], isCorrect: false },
      { text: raw.wrongAnswers[1], isCorrect: false },
      { text: raw.wrongAnswers[2], isCorrect: false },
    ];

    // Seeded shuffle so it's consistent for the day but distributed across A, B, C, D
    // Use simple deterministic shuffle based on raw.id + questionSeed
    const shuffled = [...allOptions];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = (raw.id * 7 + i * 13 + questionSeed * 5) % (i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const letters = ['A', 'B', 'C', 'D'];
    const optionsWithLetters = shuffled.map((item, idx) => `${letters[idx]}) ${item.text}`);
    const correctIdx = shuffled.findIndex((item) => item.isCorrect);

    return {
      exam: raw.exam,
      topic: raw.topic,
      difficulty: raw.difficulty,
      question: raw.question,
      options: optionsWithLetters,
      correctIndex: correctIdx,
      explanation: raw.explanation,
    };
  }, [questionSeed]);

  const handleSelect = (idx: number) => {
    if (isAnswered) return;
    if (isDailyLimitReached) {
      sound.playError();
      return;
    }
    sound.playClick();
    setSelectedOption(idx);
    setIsAnswered(true);
    recordDailyChallengeUsage();

    if (idx === activeChallenge.correctIndex) {
      sound.playSuccess();
      addXP(35, "Kunlik qiyin sinov to'g'ri yechildi!");
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {}
    } else {
      sound.playError();
    }
  };

  const nextChallenge = () => {
    sound.playClick();
    setSelectedOption(null);
    setIsAnswered(false);
    setQuestionSeed((prev) => prev + 1);
  };

  return (
    <section className="w-full py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Main Card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-white via-slate-50 to-cyan-50/20 dark:from-slate-900 dark:to-slate-950 border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-2xl p-6 sm:p-8 transition-colors">
          
          {/* Ambient Glow */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Header Badge & Streak */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400">
                <Sparkles className="w-5 h-5" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                    {tx('Kunlik Sinov (Daily Challenge)', 'Ежедневный вызов (Daily Challenge)', 'Daily Challenge')}
                  </span>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
                    {activeChallenge.difficulty}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                  {activeChallenge.exam}
                </h3>
              </div>
            </div>

            {/* Streak & XP Stats */}
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-bold">
                <Flame className="w-4 h-4 fill-amber-500 text-amber-600 dark:fill-amber-400 dark:text-amber-500" />
                <span>{streak} {tx('Kunlik Streak', 'Дней подряд', 'Day Streak')}</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 text-xs font-bold">
                <Zap className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                <span>{tx('+35 XP Mukofot', '+35 XP Награда', '+35 XP Reward')}</span>
              </div>
              <div className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold">
                {quota.fullAccess
                  ? tx('Cheksiz (VIP)', 'Безлимит (VIP)', 'Unlimited (VIP)')
                  : `${dailyChallengesUsed}/${quota.maxDailyChallenges}`}
              </div>
              <button
                onClick={nextChallenge}
                title={tx("Boshqa qiyin savolga o'tish", 'Перейти к другому сложному вопросу', 'Try another hard question')}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
              >
                <Shuffle className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Topic Badge */}
          <div className="mb-3">
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md">
              {tx('Mavzu:', 'Тема:', 'Topic:')} {activeChallenge.topic}
            </span>
          </div>

          {/* Question Text */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 mb-6 text-slate-900 dark:text-slate-100 text-sm sm:text-base leading-relaxed font-semibold">
            {activeChallenge.question}
          </div>

          {/* Options (A, B, C, D Shuffled and Distributed!) */}
          {isDailyLimitReached && !isAnswered && (
            <div className="mb-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs sm:text-sm font-bold">
              {tx(
                `Tarif bo'yicha kunlik sinov limiti tugadi (${dailyChallengesUsed}/${quota.maxDailyChallenges}). Plus, Pro yoki Premium tarifida ko'proq savollar ochiladi.`,
                `Дневной лимит по тарифу исчерпан (${dailyChallengesUsed}/${quota.maxDailyChallenges}). Откройте больше в тарифах Plus, Pro или Premium.`,
                `Daily challenge limit reached (${dailyChallengesUsed}/${quota.maxDailyChallenges}). Upgrade to Plus, Pro, or Premium for more.`
              )}
            </div>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {activeChallenge.options.map((opt, idx) => {
              let btnClass = 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700/80 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800';
              if (isAnswered) {
                if (idx === activeChallenge.correctIndex) {
                  btnClass = 'bg-emerald-500/20 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold ring-2 ring-emerald-500/30';
                } else if (idx === selectedOption) {
                  btnClass = 'bg-rose-500/20 border-rose-500 text-rose-700 dark:text-rose-300 font-bold ring-2 ring-rose-500/30';
                } else {
                  btnClass = 'bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-400 opacity-60';
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelect(idx)}
                  disabled={isAnswered || isDailyLimitReached}
                  className={`p-4 rounded-xl border text-left text-sm font-semibold transition-all flex items-center justify-between cursor-pointer ${btnClass}`}
                >
                  <span className="leading-snug">{opt}</span>
                  {isAnswered && idx === activeChallenge.correctIndex && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 ml-2" />
                  )}
                  {isAnswered && idx === selectedOption && idx !== activeChallenge.correctIndex && (
                    <XCircle className="w-5 h-5 text-rose-500 shrink-0 ml-2" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation Banner */}
          {isAnswered && (
            <div className="p-4 sm:p-5 rounded-2xl bg-sky-50 dark:bg-cyan-950/40 border border-sky-200 dark:border-cyan-800/60 text-sm animate-in fade-in slide-in-from-top-2 duration-300 shadow-sm flex flex-col gap-3">
              <div>
                <h4 className="font-bold text-cyan-700 dark:text-cyan-300 flex items-center gap-1.5 mb-1.5">
                  <CheckCircle2 className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  {tx('Qadamma-qadam ilmiy yechim:', 'Пошаговое решение:', 'Step-by-step Solution:')}
                </h4>
                <p className="text-slate-900 dark:text-slate-100 font-medium text-xs sm:text-sm leading-relaxed">
                  {activeChallenge.explanation}
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={nextChallenge}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-500 flex items-center gap-1.5 transition-all shadow-md"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>{tx("Keyingi savolga o'tish", 'Следующий вопрос', 'Next Question')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
