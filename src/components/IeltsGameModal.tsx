'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  X,
  Timer,
  Gamepad2,
  ArrowLeft,
  ArrowRight,
  Lock,
  Crown,
  Zap,
  HelpCircle,
  Play,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { sound } from '@/lib/sound';
import { useLanguage } from '@/lib/i18n';
import { useGamification } from '@/lib/xp-store';
import {
  IELTS_GAMES_CATALOG,
  IeltsGameMeta,
  HARD_IELTS_VOCAB,
  HARD_IELTS_MCQS,
  BAND_9_COMPARISON_DUELS,
  CARAVAN_PUZZLES,
  BASKET_SORT_DATA,
  IELTS_CROSSWORD,
  IELTS_WORD_SEARCH,
} from '@/data/ielts-games-data';

interface IeltsGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialGameId?: string;
}

export default function IeltsGameModal({ isOpen, onClose, initialGameId }: IeltsGameModalProps) {
  const { tx } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const { xp, activePlan, quota, addXP, claimPlanWithXP } = useGamification();
  const [activeGameId, setActiveGameId] = useState<string>(initialGameId || 'hub');
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [showRulesHint, setShowRulesHint] = useState<boolean>(false);
  const [xpError, setXpError] = useState<string | null>(null);

  const hasPro = activePlan === 'pro' || activePlan === 'premium';

  const isGameLocked = (game: (typeof IELTS_GAMES_CATALOG)[number] | null) => {
    if (!game || quota.fullAccess) return false;
    const globalIdx = IELTS_GAMES_CATALOG.findIndex((x) => x.id === game.id);
    if (globalIdx >= quota.maxGames) return true;
    return Boolean(game.isPro) && !hasPro;
  };

  useEffect(() => {
    if (isOpen) {
      setActiveGameId(initialGameId || 'hub');
      setHasStarted(false);
      setShowRulesHint(false);
      setXpError(null);
    }
  }, [isOpen, initialGameId]);

  if (!isOpen) return null;

  const activeGame = IELTS_GAMES_CATALOG.find((g) => g.id === activeGameId) || null;
  const isProLocked = isGameLocked(activeGame);

  const awardWinXP = (amount: number, label: string) => {
    const scaled = Math.max(15, Math.round(amount / 4));
    addXP(scaled, label);
    sound.playSuccess();
    try {
      confetti({ particleCount: 90, spread: 75, origin: { y: 0.6 } });
    } catch {}
  };

  const handleGoToPricing = () => {
    sound.playClick();
    onClose();
    if (pathname !== '/') {
      router.push('/#yu-pricing-section');
    } else {
      setTimeout(() => {
        document.getElementById('yu-pricing-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  };

  const handleUnlockWithXP = () => {
    sound.playClick();
    const ok = claimPlanWithXP('pro', 20000);
    if (!ok) {
      setXpError(
        `Yetarli XP mavjud emas. PRO tarifini ochish uchun 20,000 XP kerak (Sizda: ${xp.toLocaleString()} XP). Testlarni ≤ 3 xato bilan ishlab +350 XP yuting yoki pastdagi tugma orqali Pro Master sotib oling!`
      );
    } else {
      setXpError(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-2.5 sm:p-5 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl max-h-[92vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-slate-50 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 shrink-0">
          <div className="flex items-center gap-3">
            {activeGame ? (
              <button
                onClick={() => {
                  sound.playClick();
                  setActiveGameId('hub');
                  setHasStarted(false);
                  setShowRulesHint(false);
                }}
                className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                title={tx("Barcha o'yinlarga qaytish", "Назад ко всем играм", "Back to all games")}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-rose-500 text-white flex items-center justify-center shadow-md">
                <Gamepad2 className="w-5 h-5" />
              </div>
            )}

            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                <span>{activeGame ? `${activeGame.emoji} ${activeGame.title}` : tx("IELTS Band 8.5–9.0 O'yinlar Arenasi", "Арена игр IELTS Band 8.5–9.0", "IELTS Band 8.5–9.0 Games Arena")}</span>
                {activeGame?.isPro ? (
                  <span className="text-[10px] font-black uppercase bg-amber-500/20 text-amber-600 dark:text-amber-300 px-2.5 py-0.5 rounded-full border border-amber-500/35 inline-flex items-center gap-1">
                    <Crown className="w-3 h-3" /> PRO
                  </span>
                ) : (
                  <span className="text-[10px] font-black uppercase bg-rose-500/15 text-rose-600 dark:text-rose-400 px-2.5 py-0.5 rounded-full border border-rose-500/30">
                    C1–C2 Hard
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 hidden sm:block">
                {activeGame
                  ? activeGame.subtitle
                  : tx(
                      "12 ta Bepul + 5 ta PRO o'yin — boshlashdan oldin har birining qoidasi tushuntiriladi",
                      "12 бесплатных + 5 PRO игр — правила каждой объясняются перед началом",
                      "12 Free + 5 PRO games — clear instructions provided before you start"
                    )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeGame && hasStarted && !isProLocked && (
              <button
                onClick={() => { sound.playClick(); setShowRulesHint(!showRulesHint); }}
                className="px-2.5 py-1.5 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/25 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{tx("Qoida", "Правила", "Rules")}</span>
              </button>
            )}
            <button
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {!activeGame ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
              {IELTS_GAMES_CATALOG.map((g) => {
                const locked = isGameLocked(g);
                return (
                  <button
                    key={g.id}
                    onClick={() => {
                      sound.playClick();
                      setActiveGameId(g.id);
                      setHasStarted(false);
                      setXpError(null);
                    }}
                    style={{ background: g.bgCss }}
                    className={`relative rounded-2xl p-4 text-white text-center shadow-md hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col items-center justify-between min-h-[168px] cursor-pointer border ${
                      g.isPro || locked ? 'border-amber-300/60' : 'border-white/20'
                    }`}
                  >
                    <span className="self-end text-[9px] font-black uppercase px-2 py-0.5 rounded-full bg-black/40 inline-flex items-center gap-1">
                      {locked ? (
                        <>
                          <Lock className="w-2.5 h-2.5 text-amber-300" />
                          <span className="text-amber-300">{hasPro ? 'VIP' : g.isPro ? 'PRO' : 'PLUS+'}</span>
                        </>
                      ) : (
                        g.badge
                      )}
                    </span>
                    <div className="text-3xl sm:text-4xl my-2">{locked ? '🔒' : g.emoji}</div>
                    <div>
                      <div className="text-sm font-black leading-tight">{g.title}</div>
                      <div className="text-[10.5px] text-white/90 mt-1 line-clamp-2">{g.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : isProLocked ? (
            /* PRO PURCHASE GATE (STRICTLY BLOCKS NON-PRO USERS) */
            <div className="max-w-xl mx-auto my-4 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border-2 border-amber-500/50 text-white text-center space-y-5 shadow-2xl">
              <div className="w-16 h-16 mx-auto rounded-3xl bg-amber-500/20 border border-amber-400/50 text-amber-300 flex items-center justify-center shadow-inner">
                <Lock className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500 text-slate-950 text-[11px] font-black uppercase">
                  <Crown className="w-3.5 h-3.5" /> PRO Eksklyuziv O&apos;yin
                </span>
                <h4 className="text-2xl font-black">
                  {activeGame.emoji} {activeGame.title} — PRO Tarifi Uchun!
                </h4>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  {activeGame.howToPlay}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left text-xs space-y-2">
                <div className="font-bold text-amber-300">PRO / VIP tarifini sotib olsangiz quyidagi 5 ta kuchli o&apos;yin ochiladi:</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-slate-200">
                  <div>✓ 🚀 Gravitatsiya (C2 Meteorlar)</div>
                  <div>✓ ⬛ Krossvord (Akademik C1–C2)</div>
                  <div>✓ 🚘 IELTS 3D poyga (Nitro)</div>
                  <div>✓ 🐪 Karvon (Band 9 Insho)</div>
                  <div>✓ 📱 IELTS Live (Jonli Reyting)</div>
                </div>
              </div>

              {xpError && (
                <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-semibold">
                  {xpError}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={handleGoToPricing}
                  className="flex-1 py-3.5 px-5 rounded-2xl bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 text-slate-950 font-black text-xs sm:text-sm shadow-xl hover:brightness-110 transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Crown className="w-4 h-4" />
                  <span>Tarif Sotib Olish (Pro $7/oy)</span>
                </button>
                <button
                  onClick={handleUnlockWithXP}
                  className="flex-1 py-3.5 px-5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>20,000 XP bilan Ochish</span>
                </button>
              </div>
            </div>
          ) : !hasStarted ? (
            /* CLEAR "HOW TO PLAY" INTRO BRIEFING BEFORE GAME STARTS */
            <div className="max-w-xl mx-auto my-4 p-6 sm:p-8 rounded-3xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-center space-y-5 shadow-lg">
              <div
                style={{ background: activeGame.bgCss }}
                className="w-20 h-20 mx-auto rounded-3xl flex items-center justify-center text-4xl shadow-xl border border-white/25"
              >
                {activeGame.emoji}
              </div>

              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                  📘 O&apos;yin Yo&apos;riqnomasi (Qanday o&apos;ynaladi?)
                </span>
                <h4 className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                  {activeGame.title}
                </h4>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
                {activeGame.howToPlay}
              </p>

              <div className="flex flex-wrap justify-center gap-2 text-xs font-bold">
                <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                  🎯 Daraja: Band 8.0–9.0 (C1–C2)
                </span>
                <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25">
                  ⚡ Mukofot: +75 dan +220 XP gacha
                </span>
              </div>

              <button
                onClick={() => {
                  sound.playClick();
                  setHasStarted(true);
                }}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black text-sm shadow-xl hover:brightness-110 transition-all cursor-pointer inline-flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Tushundim, O&apos;yinni Boshlash →</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {showRulesHint && (
                <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/30 text-xs text-sky-800 dark:text-sky-200 font-medium">
                  <b>Qoida:</b> {activeGame.howToPlay}
                </div>
              )}
              <GameArenaRouter key={activeGame.id} game={activeGame} onWin={awardWinXP} />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-100 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between shrink-0">
          <span>⚡ IELTS o&apos;yinlarida to&apos;plangan XP umumiy profilingizga qo&apos;shiladi.</span>
          <span className="font-mono font-bold text-rose-500">
            {hasPro ? '👑 PRO Barcha 17 O‘yin Ochiq' : '12 Bepul • 5 PRO O‘yin'}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   ROUTER FOR ALL 17 HARD IELTS GAME MECHANICS
   ============================================================================ */
function GameArenaRouter({
  game,
  onWin,
}: {
  game: IeltsGameMeta;
  onWin: (xp: number, label: string) => void;
}) {
  switch (game.mechanic) {
    case 'tug_of_war':
      return <TugOfWarGame onWin={onWin} />;
    case 'wheel':
      return <SpinWheelGame onWin={onWin} />;
    case 'memory':
      return <MemoryGame onWin={onWin} />;
    case 'anagram':
      return <AnagramGame onWin={onWin} />;
    case 'which_stronger':
      return <WhichStrongerGame onWin={onWin} />;
    case 'mystery_box':
      return <MysteryBoxGame onWin={onWin} />;
    case 'word_search':
      return <WordSearchGame onWin={onWin} />;
    case 'fishing':
      return <FishingGame onWin={onWin} />;
    case 'basket':
      return <BasketSortGame onWin={onWin} />;
    case 'caravan':
      return <CaravanSequenceGame onWin={onWin} />;
    case 'gravity':
      return <GravityMeteorGame onWin={onWin} />;
    case 'crossword':
      return <CrosswordGame onWin={onWin} />;
    case 'turbo_race':
      return <Pro3DRaceGame onWin={onWin} />;
    case 'live_blitz':
      return <ProLiveLeaderboardGame onWin={onWin} />;
    case 'race':
    case 'flash_card':
    case 'marathon':
    default:
      return <TrackBlitzGame game={game} onWin={onWin} />;
  }
}

/* SHARED DETERMINISTIC OPTION SHUFFLER FOR GAMES */
type McqQuestion = {
  prompt: string;
  options: string[];
  correct: number;
  explanation: string;
  category: string;
};

function getShuffledMcq(q: McqQuestion, salt: number): McqQuestion {
  const tagged = q.options.map((opt, idx) => ({
    opt,
    isCorrect: idx === q.correct,
  }));
  let s = ((salt + 1) * 2654435761) >>> 0;
  for (let i = tagged.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = tagged[i];
    tagged[i] = tagged[j];
    tagged[j] = tmp;
  }
  return {
    ...q,
    options: tagged.map((t) => t.opt),
    correct: Math.max(0, tagged.findIndex((t) => t.isCorrect)),
  };
}

/* 1. TUG OF WAR */
function TugOfWarGame({ onWin }: { onWin: (xp: number, label: string) => void }) {
  const [ropePos, setRopePos] = useState(50);
  const [qIdx, setQIdx] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [finished, setFinished] = useState<'won' | 'lost' | null>(null);

  const q = useMemo(
    () => getShuffledMcq(HARD_IELTS_MCQS[qIdx % HARD_IELTS_MCQS.length], qIdx * 13 + 7),
    [qIdx]
  );

  const handleAnswer = (idx: number) => {
    if (finished || pickedIdx !== null) return;
    setPickedIdx(idx);
    if (idx === q.correct) {
      sound.playSuccess();
      const nextPos = Math.min(100, ropePos + 20);
      setRopePos(nextPos);
      setFeedback(`To'g'ri! (+20% tortish) — ${q.explanation}`);
      if (nextPos >= 100) {
        setFinished('won');
        onWin(180, 'IELTS Arqon tortish g‘alabasi!');
      }
    } else {
      sound.playError();
      const nextPos = Math.max(0, ropePos - 15);
      setRopePos(nextPos);
      setFeedback(`Xato! AI Examiner tortib ketdi (-15%). ${q.explanation}`);
      if (nextPos <= 0) setFinished('lost');
    }
  };

  const nextQuestion = () => {
    setPickedIdx(null);
    setFeedback(null);
    setQIdx((p) => p + 1);
  };

  return (
    <div className="space-y-5">
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
        <div className="flex justify-between text-xs font-black">
          <span className="text-rose-500">🤖 Cambridge Examiner AI</span>
          <span className="text-cyan-600 dark:text-cyan-400">Kuch balansi: {ropePos}%</span>
          <span className="text-emerald-500">🎓 Siz (Band 9)</span>
        </div>
        <div className="w-full h-5 rounded-full bg-rose-500/20 overflow-hidden relative border border-slate-300 dark:border-slate-700">
          <div className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all duration-300" style={{ width: `${ropePos}%` }} />
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 text-base transition-all duration-300" style={{ left: `${ropePos}%` }}>
            🪢
          </div>
        </div>
      </div>

      {finished ? (
        <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800 text-center space-y-3 border border-slate-200 dark:border-slate-700">
          <div className="text-4xl">{finished === 'won' ? '🏆' : '💥'}</div>
          <h4 className="text-xl font-black text-slate-900 dark:text-white">
            {finished === 'won' ? "G'alaba! Siz Cambridge AI ni yengdingiz (+180 XP)" : 'AI Examiner ustun keldi! Yana urinib ko‘ring'}
          </h4>
          <button
            onClick={() => {
              setRopePos(50);
              setQIdx((p) => p + 1);
              setPickedIdx(null);
              setFeedback(null);
              setFinished(null);
            }}
            className="px-5 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs cursor-pointer"
          >
            Qaytadan o&apos;ynash
          </button>
        </div>
      ) : (
        <McqCard q={q} pickedIdx={pickedIdx} feedback={feedback} onAnswer={handleAnswer} onNext={nextQuestion} />
      )}
    </div>
  );
}

/* 2. SPIN WHEEL */
function SpinWheelGame({ onWin }: { onWin: (xp: number, label: string) => void }) {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [spinCount, setSpinCount] = useState(0);
  const [activeChallengeIdx, setActiveChallengeIdx] = useState<number | null>(null);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [multiplier, setMultiplier] = useState(1);
  const [feedback, setFeedback] = useState<string | null>(null);

  const spin = () => {
    if (spinning) return;
    sound.playClick();
    setSpinning(true);
    setFeedback(null);
    setPickedIdx(null);
    setRotation((prev) => prev + 720 + Math.floor(Math.random() * 360));
    setTimeout(() => {
      setSpinning(false);
      setSpinCount((c) => c + 1);
      setActiveChallengeIdx(Math.floor(Math.random() * HARD_IELTS_MCQS.length));
      setMultiplier(Math.random() > 0.5 ? 2 : 1);
    }, 900);
  };

  const q = useMemo(
    () =>
      activeChallengeIdx !== null
        ? getShuffledMcq(HARD_IELTS_MCQS[activeChallengeIdx], spinCount * 17 + activeChallengeIdx)
        : null,
    [activeChallengeIdx, spinCount]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-center gap-6 p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
        <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
          <div className="absolute -top-2 z-10 text-lg">🔻</div>
          <div
            className="w-32 h-32 rounded-full border-4 border-white dark:border-slate-700 shadow-xl flex items-center justify-center text-3xl transition-transform duration-700 ease-out"
            style={{
              transform: `rotate(${rotation}deg)`,
              background: 'conic-gradient(#ec4899 0deg 60deg, #6366f1 60deg 120deg, #10b981 120deg 180deg, #f59e0b 180deg 240deg, #06b6d4 240deg 300deg, #8b5cf6 300deg 360deg)',
            }}
          >
            🎡
          </div>
        </div>
        <div className="text-center sm:text-left space-y-2">
          <div className="text-xs font-bold uppercase text-pink-500">IELTS C1–C2 Charxpalak Sinovi</div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            G&apos;ildirakni aylantiring va tushgan murakkab IELTS topshirig&apos;ini yechib 2x XP bonusi oling!
          </p>
          <button onClick={spin} disabled={spinning} className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-bold text-xs shadow-lg cursor-pointer disabled:opacity-50">
            {spinning ? 'Aylanmoqda...' : '🎯 G‘ildirakni Aylantirish'}
          </button>
        </div>
      </div>

      {q && (
        <McqCard
          q={q}
          pickedIdx={pickedIdx}
          badgeText={multiplier > 1 ? `🔥 ${multiplier}x XP BONUS` : undefined}
          feedback={feedback}
          onAnswer={(idx) => {
            if (pickedIdx !== null) return;
            setPickedIdx(idx);
            if (idx === q.correct) {
              setFeedback(`To'g'ri! +${80 * multiplier} XP — ${q.explanation}`);
              onWin(80 * multiplier, "IELTS G'ildirak sinovi!");
            } else {
              sound.playError();
              setFeedback(`Xato! ${q.explanation}`);
            }
          }}
          onNext={() => spin()}
          nextLabel="Yana aylantirish"
        />
      )}
    </div>
  );
}

/* 3. MEMORY */
function MemoryGame({ onWin }: { onWin: (xp: number, label: string) => void }) {
  const [cards, setCards] = useState<{ id: string; text: string; pairId: number; kind: 'word' | 'syn' }[]>([]);
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  const init = () => {
    const pick = [...HARD_IELTS_VOCAB].sort(() => 0.5 - Math.random()).slice(0, 6);
    const list: { id: string; text: string; pairId: number; kind: 'word' | 'syn' }[] = [];
    pick.forEach((item, idx) => {
      list.push({ id: `w-${idx}`, text: item.word, pairId: idx, kind: 'word' });
      list.push({ id: `s-${idx}`, text: item.synonym, pairId: idx, kind: 'syn' });
    });
    setCards(list.sort(() => 0.5 - Math.random()));
    setFlipped([]);
    setMatched([]);
    setMoves(0);
  };

  useEffect(() => { init(); }, []);

  const handleFlip = (c: { id: string; pairId: number; kind: 'word' | 'syn' }) => {
    if (matched.includes(c.pairId) || flipped.includes(c.id) || flipped.length >= 2) return;
    sound.playClick();
    const nextFlipped = [...flipped, c.id];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      const first = cards.find((x) => x.id === nextFlipped[0]);
      const second = cards.find((x) => x.id === nextFlipped[1]);
      if (first && second && first.pairId === second.pairId && first.kind !== second.kind) {
        sound.playSuccess();
        const nextMatched = [...matched, first.pairId];
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.length === 6) onWin(160, 'C2 Academic Xotira o‘yini!');
      } else {
        setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold bg-slate-50 dark:bg-slate-800 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700">
        <span>Topildi: {matched.length} / 6 C2 juftlik</span>
        <span>Urinishlar: {moves}</span>
        <button onClick={init} className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 font-black cursor-pointer">Yangilash</button>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {cards.map((c) => {
          const isOpen = flipped.includes(c.id) || matched.includes(c.pairId);
          const isDone = matched.includes(c.pairId);
          return (
            <button
              key={c.id}
              onClick={() => handleFlip(c)}
              className={`h-24 rounded-2xl border p-2 text-xs font-black flex flex-col items-center justify-center transition-all cursor-pointer ${
                isDone
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-600 dark:text-emerald-300'
                  : isOpen
                  ? 'bg-amber-500 text-slate-950 border-amber-400 scale-[1.03]'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:border-amber-400'
              }`}
            >
              {isOpen ? (
                <>
                  <span>{c.text}</span>
                  <span className="text-[9px] uppercase opacity-75 mt-1">{c.kind === 'word' ? 'C2 Word' : 'Synonym'}</span>
                </>
              ) : (
                <span className="text-2xl">🃏</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* 4. ANAGRAM */
function AnagramGame({ onWin }: { onWin: (xp: number, label: string) => void }) {
  const [idx, setIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [status, setStatus] = useState<'playing' | 'won' | 'wrong'>('playing');

  const item = HARD_IELTS_VOCAB[idx % HARD_IELTS_VOCAB.length];
  const letters = useMemo(() => {
    const arr = item.word.split('');
    const mixed = arr
      .map((ch, i) => ({ ch, sortKey: (i * 7 + (idx + 1) * 5) % (arr.length * 2 + 1) }))
      .sort((a, b) => a.sortKey - b.sortKey)
      .map((x) => x.ch);
    if (mixed.join('') === item.word && mixed.length > 1) {
      const first = mixed.shift()!;
      mixed.push(first);
    }
    return mixed;
  }, [item.word, idx]);

  const builtWord = pickedIndices.map((i) => letters[i]).join('');

  const handlePick = (letterIdx: number) => {
    if (pickedIndices.includes(letterIdx) || status === 'won') return;
    sound.playClick();
    const next = [...pickedIndices, letterIdx];
    setPickedIndices(next);
    setStatus('playing');
    const candidate = next.map((i) => letters[i]).join('');
    if (candidate.length === item.word.length) {
      if (candidate === item.word) {
        setStatus('won');
        onWin(120, `C2 So'z topildi: ${item.word}`);
      } else {
        sound.playError();
        setStatus('wrong');
      }
    }
  };

  const handleBackspace = () => {
    if (pickedIndices.length === 0 || status === 'won') return;
    sound.playClick();
    setPickedIndices((prev) => prev.slice(0, -1));
    setStatus('playing');
  };

  return (
    <div className="space-y-5 p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
      <div className="text-xs font-bold uppercase text-teal-600 dark:text-teal-400">
        C2 Definition Clue ({item.word.length} harf) • Sinonim: {item.synonym}
      </div>
      <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
        &ldquo;{item.definition}&rdquo; ({item.uz})
      </h4>
      <div className="min-h-[56px] p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 font-mono text-lg font-black tracking-widest text-teal-600 dark:text-teal-300">
        {builtWord || 'Harflarni bosib so‘zni yig‘ing...'}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {letters.map((ch, i) => {
          const used = pickedIndices.includes(i);
          return (
            <button
              key={i}
              disabled={used}
              onClick={() => handlePick(i)}
              className={`w-11 h-11 rounded-xl font-mono text-base font-black border transition-all cursor-pointer ${
                used ? 'opacity-25 bg-slate-200 dark:bg-slate-700 border-transparent' : 'bg-white dark:bg-slate-900 border-teal-500/40 hover:bg-teal-500 hover:text-white text-slate-900 dark:text-white shadow-sm'
              }`}
            >
              {ch}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap justify-between items-center gap-2 pt-2">
        <div className="flex items-center gap-2">
          <button onClick={handleBackspace} disabled={pickedIndices.length === 0 || status === 'won'} className="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-xs font-bold cursor-pointer disabled:opacity-40">
            ← Orqaga
          </button>
          <button onClick={() => { setPickedIndices([]); setStatus('playing'); }} className="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-xs font-bold cursor-pointer">
            Tozalash
          </button>
        </div>
        {status === 'won' && <span className="text-xs font-black text-emerald-500">✓ To&apos;g&apos;ri! +120 XP</span>}
        {status === 'wrong' && <span className="text-xs font-black text-rose-500">✗ Noto&apos;g&apos;ri tartib! Qayta tering</span>}
        <button onClick={() => { setIdx((p) => (p + 1) % HARD_IELTS_VOCAB.length); setPickedIndices([]); setStatus('playing'); }} className="px-4 py-2 rounded-xl bg-teal-500 text-white text-xs font-bold cursor-pointer">
          Keyingi so&apos;z →
        </button>
      </div>
    </div>
  );
}

/* 5. WHICH STRONGER */
function WhichStrongerGame({ onWin }: { onWin: (xp: number, label: string) => void }) {
  const [idx, setIdx] = useState(0);
  const [pickedSide, setPickedSide] = useState<'A' | 'B' | null>(null);
  const [result, setResult] = useState<'ok' | 'err' | null>(null);
  const duel = BAND_9_COMPARISON_DUELS[idx % BAND_9_COMPARISON_DUELS.length];
  const strongFirst = ((idx * 3 + duel.topic.length) % 2) === 1;
  const firstText = strongFirst ? duel.strong : duel.weak;
  const secondText = strongFirst ? duel.weak : duel.strong;

  const choose = (side: 'A' | 'B', pickedStrong: boolean) => {
    if (result !== null) return;
    setPickedSide(side);
    if (pickedStrong) {
      setResult('ok');
      onWin(90, 'Band 9 Academic Precision!');
    } else {
      sound.playError();
      setResult('err');
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-xs font-bold uppercase text-indigo-500">{duel.topic}</div>
      <h4 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
        Qaysi jumla Cambridge Examiner tomonidan Band 8.5–9.0 ga loyiq deb baholanadi?
      </h4>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          disabled={result !== null}
          onClick={() => choose('A', strongFirst)}
          className={`p-5 rounded-2xl border-2 text-left text-sm font-semibold transition-all cursor-pointer ${
            result !== null && strongFirst
              ? 'border-emerald-500 bg-emerald-500/10 text-slate-900 dark:text-white'
              : pickedSide === 'A' && !strongFirst
              ? 'border-rose-500 bg-rose-500/10 text-slate-900 dark:text-white'
              : 'border-slate-200 dark:border-slate-700 hover:border-indigo-500 bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100'
          }`}
        >
          <span className="text-xs font-black text-indigo-500 block mb-2">Variant A</span>
          &ldquo;{firstText}&rdquo;
        </button>
        <button
          disabled={result !== null}
          onClick={() => choose('B', !strongFirst)}
          className={`p-5 rounded-2xl border-2 text-left text-sm font-semibold transition-all cursor-pointer ${
            result !== null && !strongFirst
              ? 'border-emerald-500 bg-emerald-500/10 text-slate-900 dark:text-white'
              : pickedSide === 'B' && strongFirst
              ? 'border-rose-500 bg-rose-500/10 text-slate-900 dark:text-white'
              : 'border-slate-200 dark:border-slate-700 hover:border-indigo-500 bg-slate-50 dark:bg-slate-800/70 text-slate-800 dark:text-slate-100'
          }`}
        >
          <span className="text-xs font-black text-indigo-500 block mb-2">Variant B</span>
          &ldquo;{secondText}&rdquo;
        </button>
      </div>
      {result && (
        <div className={`p-4 rounded-2xl border text-xs font-medium ${result === 'ok' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'}`}>
          <b>{result === 'ok' ? "✓ To'g'ri!" : '✗ Xato!'}</b> {duel.reason}
        </div>
      )}
      <div className="flex justify-end">
        <button onClick={() => { setResult(null); setPickedSide(null); setIdx((p) => (p + 1) % BAND_9_COMPARISON_DUELS.length); }} className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer">
          Keyingi taqqoslash →
        </button>
      </div>
    </div>
  );
}

/* 6. MYSTERY BOX */
function MysteryBoxGame({ onWin }: { onWin: (xp: number, label: string) => void }) {
  const [opened, setOpened] = useState<number[]>([]);
  const [currentBox, setCurrentBox] = useState<number | null>(null);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const openBox = (boxIdx: number) => {
    if (opened.includes(boxIdx)) return;
    sound.playClick();
    setOpened((prev) => [...prev, boxIdx]);
    setCurrentBox(boxIdx);
    setPickedIdx(null);
    setFeedback(null);
  };

  const q = useMemo(
    () =>
      currentBox !== null
        ? getShuffledMcq(HARD_IELTS_MCQS[(currentBox * 3 + 1) % HARD_IELTS_MCQS.length], currentBox * 23 + 5)
        : null,
    [currentBox]
  );

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {[0, 1, 2, 3, 4, 5].map((b) => {
          const isOpened = opened.includes(b);
          return (
            <button
              key={b}
              onClick={() => openBox(b)}
              className={`h-24 rounded-2xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                isOpened ? 'bg-sky-500/15 border-sky-500 text-sky-600 dark:text-sky-300' : 'bg-gradient-to-br from-sky-500 to-blue-600 border-white/20 text-white shadow-lg hover:scale-105'
              }`}
            >
              <span className="text-3xl">{isOpened ? '🔓' : '🎁'}</span>
              <span className="text-[11px] font-black mt-1">Quti #{b + 1}</span>
            </button>
          );
        })}
      </div>
      {q ? (
        <McqCard
          q={q}
          pickedIdx={pickedIdx}
          badgeText={`🎁 Quti #${(currentBox ?? 0) + 1} Sinovi`}
          feedback={feedback}
          onAnswer={(idx) => {
            if (pickedIdx !== null) return;
            setPickedIdx(idx);
            if (idx === q.correct) {
              setFeedback(`Ajoyib! +110 XP — ${q.explanation}`);
              onWin(110, 'Sirli IELTS Quti yechimi!');
            } else {
              sound.playError();
              setFeedback(`Xato! ${q.explanation}`);
            }
          }}
        />
      ) : (
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-center text-sm text-slate-500">
          Yuqoridagi sirli qutilardan birini oching!
        </div>
      )}
    </div>
  );
}

/* 7. WORD SEARCH */
function WordSearchGame({ onWin }: { onWin: (xp: number, label: string) => void }) {
  const [selectedCells, setSelectedCells] = useState<string[]>([]);
  const [foundWords, setFoundWords] = useState<string[]>([]);

  const toggleCell = (r: number, c: number) => {
    sound.playClick();
    const key = `${r}-${c}`;
    const next = selectedCells.includes(key) ? selectedCells.filter((k) => k !== key) : [...selectedCells, key];
    setSelectedCells(next);

    const wordAtRow = IELTS_WORD_SEARCH.grid[r].join('');
    const matchedTarget = IELTS_WORD_SEARCH.targets.find((t) => wordAtRow.includes(t.word));
    if (matchedTarget && !foundWords.includes(matchedTarget.word)) {
      const startCol = wordAtRow.indexOf(matchedTarget.word);
      const allRowCellsSelected = Array.from({ length: matchedTarget.word.length }).every((_, offset) =>
        next.includes(`${r}-${startCol + offset}`)
      );
      if (allRowCellsSelected) {
        setFoundWords([...foundWords, matchedTarget.word]);
        setSelectedCells([]);
        onWin(100, `C2 So'z topildi: ${matchedTarget.word}`);
      }
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
      <div className="md:col-span-7 grid grid-cols-8 gap-1.5 bg-slate-100 dark:bg-slate-800 p-3 rounded-2xl border border-slate-200 dark:border-slate-700">
        {IELTS_WORD_SEARCH.grid.map((row, r) =>
          row.map((ch, c) => {
            const key = `${r}-${c}`;
            const isSel = selectedCells.includes(key);
            const rowStr = row.join('');
            const isRowFound = foundWords.some((fw) => rowStr.includes(fw) && c >= rowStr.indexOf(fw) && c < rowStr.indexOf(fw) + fw.length);
            return (
              <button
                key={key}
                onClick={() => toggleCell(r, c)}
                className={`h-9 sm:h-10 rounded-lg font-mono text-sm font-black transition-all cursor-pointer ${
                  isRowFound ? 'bg-emerald-500 text-white' : isSel ? 'bg-cyan-500 text-slate-950 scale-105' : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {ch}
              </button>
            );
          })
        )}
      </div>
      <div className="md:col-span-5 space-y-2.5">
        <div className="text-xs font-black uppercase text-emerald-500">
          Izohlar bo&apos;yicha katakchalarni belgilang ({foundWords.length}/{IELTS_WORD_SEARCH.targets.length}):
        </div>
        {IELTS_WORD_SEARCH.targets.map((t) => {
          const done = foundWords.includes(t.word);
          return (
            <div key={t.word} className={`p-3 rounded-xl border text-xs ${done ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-300 line-through' : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'}`}>
              <span className="font-bold">{done ? t.word : `${t.word.length} harf`}:</span> {t.clue}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* 8. FISHING */
function FishingGame({ onWin }: { onWin: (xp: number, label: string) => void }) {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [locked, setLocked] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const target = HARD_IELTS_VOCAB[round % HARD_IELTS_VOCAB.length];
  const options = useMemo(() => {
    const pool = HARD_IELTS_VOCAB.filter((v) => v.word !== target.word);
    const distractors = [
      pool[(round * 3) % pool.length],
      pool[(round * 3 + 4) % pool.length],
      pool[(round * 3 + 8) % pool.length],
    ].map((v) => ({ label: v.synonym, correct: false }));
    const all = [{ label: target.synonym, correct: true }, ...distractors];
    const rot = (round * 3 + 1) % all.length;
    return [...all.slice(rot), ...all.slice(0, rot)];
  }, [round, target]);

  const catchFish = (isCorrect: boolean, label: string) => {
    if (locked) return;
    setLocked(true);
    if (isCorrect) {
      setScore((s) => s + 1);
      setFeedback(`🎣 Tutildi! "${target.word}" = "${label}" (${target.uz})`);
      onWin(75, `Baliq ovlash: ${target.word}`);
      setTimeout(() => {
        setFeedback(null);
        setLocked(false);
        setRound((r) => r + 1);
      }, 950);
    } else {
      sound.playError();
      setFeedback(`❌ Noto'g'ri baliq! "${target.word}" so'zining sinonimi "${target.synonym}". Keyingisi...`);
      setTimeout(() => {
        setFeedback(null);
        setLocked(false);
        setRound((r) => r + 1);
      }, 1300);
    }
  };

  return (
    <div className="space-y-5">
      <div className="p-5 rounded-3xl bg-gradient-to-r from-sky-500 to-cyan-600 text-white flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold uppercase opacity-80">Nishondagi C2 So&apos;z:</span>
          <h4 className="text-2xl sm:text-3xl font-black tracking-wide">{target.word}</h4>
          <p className="text-xs opacity-90 mt-1">{target.definition}</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-black font-mono">{score} 🐟</div>
          <div className="text-[11px] opacity-80">Ovlash hisobi</div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3.5">
        {options.map((opt, i) => (
          <button
            key={i}
            disabled={locked}
            onClick={() => catchFish(opt.correct, opt.label)}
            className="p-5 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border-2 border-sky-200 dark:border-sky-800 hover:border-sky-500 hover:scale-[1.03] transition-all flex items-center justify-between cursor-pointer disabled:opacity-70"
          >
            <span className="text-2xl">🐠</span>
            <span className="text-sm sm:text-base font-black text-slate-900 dark:text-white">{opt.label}</span>
            <span className="text-xs text-sky-500 font-bold">Tutish</span>
          </button>
        ))}
      </div>
      {feedback && <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 text-center">{feedback}</div>}
    </div>
  );
}

/* 9. BASKET SORT */
function BasketSortGame({ onWin }: { onWin: (xp: number, label: string) => void }) {
  const [itemIdx, setItemIdx] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const items = BASKET_SORT_DATA.items;
  const done = itemIdx >= items.length;
  const curr = items[itemIdx];

  const handleSort = (catId: string) => {
    if (done) return;
    if (curr.categoryId === catId) {
      sound.playSuccess();
      setFeedback(`✓ "${curr.text}" (${curr.hint}) to'g'ri savatga tushdi!`);
      if (itemIdx + 1 >= items.length) onWin(160, 'IELTS Savat saralash muvaffaqiyati!');
      setItemIdx((i) => i + 1);
    } else {
      sound.playError();
      setFeedback(`✗ Noto'g'ri savat! "${curr.text}" — "${curr.hint}" ma'nosini bildiradi.`);
    }
  };

  return (
    <div className="space-y-5">
      {done ? (
        <div className="p-6 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3">
          <div className="text-4xl">🧺</div>
          <h4 className="text-xl font-black text-emerald-600 dark:text-emerald-300">Barcha {items.length} ta C2 ibora to&apos;g&apos;ri saralandi! (+160 XP)</h4>
          <button onClick={() => { setItemIdx(0); setFeedback(null); }} className="px-5 py-2 rounded-xl bg-emerald-500 text-white text-xs font-bold cursor-pointer">Qayta o&apos;ynash</button>
        </div>
      ) : (
        <>
          <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center">
            <span className="text-xs font-bold uppercase text-amber-600 dark:text-amber-400">Savatga joylang ({itemIdx + 1}/{items.length}):</span>
            <h4 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">{curr.text}</h4>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {BASKET_SORT_DATA.categories.map((cat) => (
              <button key={cat.id} onClick={() => handleSort(cat.id)} className={`p-4 rounded-2xl bg-gradient-to-r ${cat.color} text-white font-black text-xs sm:text-sm shadow-md hover:brightness-110 active:scale-95 transition-all cursor-pointer`}>
                🧺 {cat.label}
              </button>
            ))}
          </div>
          {feedback && <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-center">{feedback}</div>}
        </>
      )}
    </div>
  );
}

/* 10. PRO CARAVAN (BAND 9 ESSAY COHERENCE) */
function CaravanSequenceGame({ onWin }: { onWin: (xp: number, label: string) => void }) {
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const puzzle = CARAVAN_PUZZLES[puzzleIdx % CARAVAN_PUZZLES.length];
  const scrambled = useMemo(() => [puzzle.correctOrder[2], puzzle.correctOrder[0], puzzle.correctOrder[3], puzzle.correctOrder[1]], [puzzle]);
  const [chosen, setChosen] = useState<string[]>([]);
  const [checked, setChecked] = useState<boolean | null>(null);

  const toggleSentence = (s: string) => {
    sound.playClick();
    setChosen(chosen.includes(s) ? chosen.filter((x) => x !== s) : [...chosen, s]);
    setChecked(null);
  };

  const verify = () => {
    const ok = chosen.length === 4 && chosen.every((s, i) => s === puzzle.correctOrder[i]);
    setChecked(ok);
    if (ok) onWin(200, '👑 PRO Band 9 Karvon Coherence ustasi!');
    else sound.playError();
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-600 to-red-700 text-white flex items-center justify-between">
        <div>
          <span className="text-[10px] font-black uppercase bg-black/30 px-2 py-0.5 rounded-full">👑 PRO Band 9 Coherence</span>
          <div className="text-sm font-black mt-1">{puzzle.title}</div>
        </div>
        <div className="text-right font-mono text-xs">
          <div className="font-black text-lg">{chosen.length}/4</div>
          <div>Tartiblandi</div>
        </div>
      </div>

      <div className="space-y-2">
        {scrambled.map((s, i) => {
          const orderNum = chosen.indexOf(s);
          return (
            <button
              key={i}
              onClick={() => toggleSentence(s)}
              className={`w-full p-3.5 rounded-2xl border text-left text-xs sm:text-sm font-medium transition-all flex items-start gap-3 cursor-pointer ${
                orderNum >= 0 ? 'bg-rose-500/10 border-rose-500 text-slate-900 dark:text-white font-bold' : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <span className="w-7 h-7 rounded-full bg-rose-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                {orderNum >= 0 ? orderNum + 1 : '🐪'}
              </span>
              <span>{s}</span>
            </button>
          );
        })}
      </div>

      {checked !== null && (
        <div className={`p-3.5 rounded-2xl border text-xs ${checked ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'}`}>
          {checked ? `✓ Mukammal Band 9 tartib! (+200 XP) ${puzzle.explanation}` : `✗ Tartib xato. Maslahat: ${puzzle.explanation}`}
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <button onClick={() => { setChosen([]); setChecked(null); }} className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-700 text-xs font-bold cursor-pointer">Qayta terish</button>
        <div className="flex gap-2">
          <button disabled={chosen.length < 4} onClick={verify} className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold disabled:opacity-40 cursor-pointer">Tekshirish</button>
          <button onClick={() => { setChosen([]); setChecked(null); setPuzzleIdx((p) => (p + 1) % CARAVAN_PUZZLES.length); }} className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs font-bold cursor-pointer">Keyingi matn →</button>
        </div>
      </div>
    </div>
  );
}

/* 11. PRO GRAVITY METEOR SHIELD */
function GravityMeteorGame({ onWin }: { onWin: (xp: number, label: string) => void }) {
  const [idx, setIdx] = useState(0);
  const [altitude, setAltitude] = useState(0);
  const [lives, setLives] = useState(3);
  const [stopped, setStopped] = useState(0);
  const [wave, setWave] = useState(1);
  const [gameOver, setGameOver] = useState(false);

  const target = HARD_IELTS_VOCAB[idx % HARD_IELTS_VOCAB.length];
  const choices = useMemo(() => {
    const pool = HARD_IELTS_VOCAB.filter((v) => v.word !== target.word);
    const wrong = [
      pool[(idx * 5 + 1) % pool.length],
      pool[(idx * 5 + 4) % pool.length],
      pool[(idx * 5 + 7) % pool.length],
    ].map((v) => ({ label: v.synonym, ok: false }));
    const all = [{ label: target.synonym, ok: true }, ...wrong];
    const rot = (idx * 3 + 2) % all.length;
    return [...all.slice(rot), ...all.slice(0, rot)];
  }, [idx, target]);

  useEffect(() => {
    if (gameOver) return;
    const t = setInterval(() => {
      setAltitude((a) => Math.min(100, a + (2.6 + wave * 0.55)));
    }, 240);
    return () => clearInterval(t);
  }, [gameOver, wave]);

  // Separate effect prevents React StrictMode double life-decrement bug
  useEffect(() => {
    if (altitude < 100 || gameOver) return;
    sound.playError();
    setAltitude(0);
    setIdx((i) => i + 1);
    setLives((l) => {
      const nl = l - 1;
      if (nl <= 0) setGameOver(true);
      return nl;
    });
  }, [altitude, gameOver]);

  const shoot = (ok: boolean) => {
    if (gameOver) return;
    if (ok) {
      sound.playSuccess();
      const next = stopped + 1;
      setStopped(next);
      setAltitude(0);
      setIdx((i) => i + 1);
      if (next % 4 === 0) {
        setWave((w) => w + 1);
        onWin(180, '👑 PRO Gravitatsiya C2 Himoyasi!');
      }
    } else {
      sound.playError();
      setAltitude((a) => Math.min(95, a + 18));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center text-xs font-black bg-slate-900 text-white p-3.5 rounded-2xl border border-cyan-500/30">
        <span>❤️ Qalqon: {Math.max(0, lives)}/3</span>
        <span className="text-amber-300">🌊 To&apos;lqin: {wave}</span>
        <span className="text-cyan-300">☄️ Yo&apos;q qilingan: {stopped}</span>
      </div>
      {gameOver ? (
        <div className="p-6 rounded-3xl bg-slate-900 text-white text-center space-y-3">
          <div className="text-4xl">🚀</div>
          <h4 className="text-xl font-black">Missiya yakunlandi! {stopped} ta C2 meteorit to&apos;xtatildi.</h4>
          <button onClick={() => { setLives(3); setStopped(0); setWave(1); setAltitude(0); setGameOver(false); }} className="px-5 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-black text-xs cursor-pointer">Qayta uchish</button>
        </div>
      ) : (
        <>
          <div className="relative h-48 rounded-3xl bg-[radial-gradient(ellipse_at_top,_#0e7490,_#020617)] border border-cyan-500/40 overflow-hidden p-4 shadow-inner">
            <div
              className="absolute left-1/2 -translate-x-1/2 px-4 py-2 rounded-2xl bg-gradient-to-r from-rose-600 to-orange-500 border border-amber-300/60 text-white font-black text-sm shadow-xl transition-all duration-200 whitespace-nowrap"
              style={{ top: `${Math.min(72, altitude * 0.72)}%` }}
            >
              ☄️ {target.word}
            </div>
            <div className="absolute bottom-3 inset-x-4 text-center text-xs text-cyan-200 font-mono bg-black/40 py-1 rounded-xl">
              Ma&apos;nosi: &ldquo;{target.uz}&rdquo; — Aniq sinonimni bosing!
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {choices.map((c, i) => (
              <button key={i} onClick={() => shoot(c.ok)} className="p-3.5 rounded-2xl bg-slate-800 hover:bg-cyan-600 text-white font-bold text-xs sm:text-sm border border-slate-700 transition-all cursor-pointer">
                🚀 {c.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* 12. PRO CROSSWORD WITH 1-LETTER HINT */
function CrosswordGame({ onWin }: { onWin: (xp: number, label: string) => void }) {
  const [gridVals, setGridVals] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<string | null>(null);

  const activeCells = useMemo(() => {
    const map = new Map<string, { expected: string; clueIds: number[] }>();
    IELTS_CROSSWORD.clues.forEach((cl) => {
      for (let i = 0; i < cl.word.length; i++) {
        const r = cl.dir === 'across' ? cl.row : cl.row + i;
        const c = cl.dir === 'across' ? cl.col + i : cl.col;
        const key = `${r}-${c}`;
        const prev = map.get(key);
        map.set(key, { expected: cl.word[i], clueIds: prev ? [...prev.clueIds, cl.id] : [cl.id] });
      }
    });
    return map;
  }, []);

  const revealHint = () => {
    sound.playClick();
    for (const [key, cell] of activeCells.entries()) {
      if ((gridVals[key] || '').toUpperCase() !== cell.expected) {
        setGridVals((prev) => ({ ...prev, [key]: cell.expected }));
        break;
      }
    }
  };

  const checkAll = () => {
    let correct = 0;
    activeCells.forEach((cell, key) => {
      if ((gridVals[key] || '').toUpperCase() === cell.expected) correct++;
    });
    if (correct === activeCells.size) {
      setStatus(`✓ Ajoyib! Barcha ${activeCells.size} katak to'g'ri to'ldirildi! (+220 XP)`);
      onWin(220, '👑 PRO C2 Akademik Krossvord yechimi!');
    } else {
      sound.playError();
      setStatus(`Hozircha ${correct} / ${activeCells.size} ta harf to'g'ri.`);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
      <div className="md:col-span-7 overflow-x-auto">
        <div className="grid gap-1 bg-slate-900 p-3.5 rounded-2xl w-fit mx-auto border border-violet-500/40" style={{ gridTemplateColumns: `repeat(${IELTS_CROSSWORD.size}, minmax(30px, 38px))` }}>
          {Array.from({ length: IELTS_CROSSWORD.size }).map((_, r) =>
            Array.from({ length: IELTS_CROSSWORD.size }).map((__, c) => {
              const key = `${r}-${c}`;
              const cell = activeCells.get(key);
              if (!cell) return <div key={key} className="w-8 h-8 sm:w-9 sm:h-9 bg-slate-800/40 rounded" />;
              const starter = IELTS_CROSSWORD.clues.find((cl) => cl.row === r && cl.col === c);
              const val = (gridVals[key] || '').toUpperCase();
              const isMatch = val && val === cell.expected;
              return (
                <div key={key} className="relative w-8 h-8 sm:w-9 sm:h-9">
                  {starter && <span className="absolute top-0.5 left-1 text-[8px] font-black text-violet-600 pointer-events-none">{starter.id}</span>}
                  <input
                    maxLength={1}
                    value={gridVals[key] || ''}
                    onChange={(e) => setGridVals((prev) => ({ ...prev, [key]: e.target.value.toUpperCase() }))}
                    className={`w-full h-full text-center font-mono font-black text-sm uppercase rounded border focus:outline-none focus:ring-2 focus:ring-violet-500 ${
                      isMatch ? 'bg-emerald-50 text-emerald-700 border-emerald-500' : 'bg-white text-slate-900 border-violet-400'
                    }`}
                  />
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="md:col-span-5 space-y-2.5">
        <div className="text-xs font-black uppercase text-violet-500">👑 PRO Krossvord Savollari (C1–C2):</div>
        {IELTS_CROSSWORD.clues.map((cl) => (
          <div key={cl.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs">
            <b>{cl.id}. ({cl.dir === 'across' ? 'Gorizontal' : 'Vertikal'}, {cl.word.length} harf):</b> {cl.clue}
          </div>
        ))}
        {status && <div className="p-2.5 rounded-xl bg-violet-500/15 text-violet-700 dark:text-violet-300 text-xs font-bold">{status}</div>}
        <div className="flex gap-2">
          <button onClick={revealHint} className="px-3.5 py-2.5 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30 font-bold text-xs cursor-pointer">
            💡 1-Harf Yordam
          </button>
          <button onClick={checkAll} className="flex-1 py-2.5 rounded-xl bg-violet-600 text-white font-bold text-xs cursor-pointer">
            Tekshirish
          </button>
        </div>
      </div>
    </div>
  );
}

/* 13. PRO 3D NITRO RACE */
function Pro3DRaceGame({ onWin }: { onWin: (xp: number, label: string) => void }) {
  const [qIdx, setQIdx] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [speedKmh, setSpeedKmh] = useState(120);
  const [distancePct, setDistancePct] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const q = useMemo(
    () => getShuffledMcq(HARD_IELTS_MCQS[(qIdx + 2) % HARD_IELTS_MCQS.length], qIdx * 19 + 11),
    [qIdx]
  );

  const handleAnswer = (idx: number) => {
    if (finished || pickedIdx !== null) return;
    setPickedIdx(idx);
    if (idx === q.correct) {
      sound.playSuccess();
      const nextDist = Math.min(100, distancePct + 20);
      setDistancePct(nextDist);
      setSpeedKmh((s) => Math.min(260, s + 30));
      setFeedback(`💨 NITRO BOOST! (+30 km/h) — ${q.explanation}`);
      if (nextDist >= 100) {
        setFinished(true);
        onWin(220, '👑 PRO IELTS 3D Poyga Chempioni!');
      }
    } else {
      sound.playError();
      setSpeedKmh((s) => Math.max(80, s - 25));
      setFeedback(`⚠️ Tormoz! ${q.explanation}`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="relative h-40 rounded-3xl bg-gradient-to-b from-sky-900 via-slate-900 to-slate-950 border border-emerald-500/40 overflow-hidden p-4 flex flex-col justify-between text-white">
        <div className="flex justify-between items-center text-xs font-black z-10">
          <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950">🚘 3D NITRO TRASSA</span>
          <span className="font-mono text-amber-300 text-base">{speedKmh} km/soat</span>
          <span className="font-mono">Marra: {distancePct}%</span>
        </div>
        {/* 3D Perspective Road */}
        <div className="relative h-16 w-full flex items-center justify-center">
          <div className="w-full h-3 rounded-full bg-slate-800 border border-slate-700 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all duration-300" style={{ width: `${distancePct}%` }} />
          </div>
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 text-3xl transition-all duration-300" style={{ left: `${Math.max(8, Math.min(92, distancePct))}%` }}>
            🏎️
          </div>
        </div>
      </div>

      {finished ? (
        <div className="p-6 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-3">
          <div className="text-4xl">🏆</div>
          <h4 className="text-xl font-black text-emerald-600 dark:text-emerald-300">Marra #1! Siz 3D Nitro poygada g&apos;olib bo&apos;ldingiz (+220 XP)</h4>
          <button onClick={() => { setDistancePct(0); setSpeedKmh(120); setFinished(false); setPickedIdx(null); setFeedback(null); setQIdx((p) => p + 1); }} className="px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs cursor-pointer">
            Yana poyga qilish
          </button>
        </div>
      ) : (
        <McqCard q={q} pickedIdx={pickedIdx} feedback={feedback} onAnswer={handleAnswer} onNext={() => { setPickedIdx(null); setFeedback(null); setQIdx((p) => p + 1); }} />
      )}
    </div>
  );
}

/* 14. PRO LIVE BLITZ LEADERBOARD */
function ProLiveLeaderboardGame({ onWin }: { onWin: (xp: number, label: string) => void }) {
  const [qIdx, setQIdx] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [myPoints, setMyPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const q = useMemo(
    () => getShuffledMcq(HARD_IELTS_MCQS[(qIdx + 4) % HARD_IELTS_MCQS.length], qIdx * 29 + 3),
    [qIdx]
  );

  const rivals = [
    { name: 'Siz (Jonli)', pts: myPoints, me: true },
    { name: 'Madina K. (Band 8.5)', pts: 420 + Math.min(80, qIdx * 15), me: false },
    { name: 'Sardor B. (Band 8.0)', pts: 310 + Math.min(75, qIdx * 10), me: false },
  ].sort((a, b) => b.pts - a.pts);

  const handleAnswer = (idx: number) => {
    if (done || pickedIdx !== null) return;
    setPickedIdx(idx);
    if (idx === q.correct) {
      sound.playSuccess();
      const nextStreak = streak + 1;
      const pts = myPoints + 120 + nextStreak * 20;
      setStreak(nextStreak);
      setMyPoints(pts);
      setFeedback(`🔥 +${120 + nextStreak * 20} ball! ${q.explanation}`);
      if (pts >= 500) {
        setDone(true);
        onWin(210, '👑 PRO IELTS Live #1 Chempion!');
      }
    } else {
      sound.playError();
      setStreak(0);
      setFeedback(`✗ Seriya uzildi! ${q.explanation}`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-indigo-950 text-white border border-indigo-500/40 space-y-2">
        <div className="flex justify-between text-xs font-black">
          <span className="text-rose-400">● JONLI REYTING (Maqsad: 500 ball)</span>
          <span className="text-amber-300">🔥 Seriya: {streak}x</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {rivals.map((r, i) => (
            <div key={r.name} className={`p-2 rounded-xl text-xs ${r.me ? 'bg-indigo-600 border border-cyan-400 font-black' : 'bg-white/10'}`}>
              <div>#{i + 1} {r.name}</div>
              <div className="font-mono text-amber-300">{r.pts} pts</div>
            </div>
          ))}
        </div>
      </div>

      {done ? (
        <div className="p-6 rounded-3xl bg-indigo-500/15 border border-indigo-500/30 text-center space-y-3">
          <div className="text-4xl">🥇</div>
          <h4 className="text-xl font-black text-indigo-600 dark:text-indigo-300">Jonli Arenada #1 o&apos;rin! (+210 XP)</h4>
          <button onClick={() => { setMyPoints(0); setStreak(0); setDone(false); setPickedIdx(null); setFeedback(null); setQIdx((p) => p + 1); }} className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-black text-xs cursor-pointer">
            Yangi Live Raund
          </button>
        </div>
      ) : (
        <McqCard q={q} pickedIdx={pickedIdx} feedback={feedback} onAnswer={handleAnswer} onNext={() => { setPickedIdx(null); setFeedback(null); setQIdx((p) => p + 1); }} />
      )}
    </div>
  );
}

/* 15. TRACK / FLASH CARD / MARATHON (FREE) */
function TrackBlitzGame({ game, onWin }: { game: IeltsGameMeta; onWin: (xp: number, label: string) => void }) {
  const [qIdx, setQIdx] = useState(0);
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const [progress, setProgress] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const totalRounds = 5;
  const q = useMemo(
    () => getShuffledMcq(HARD_IELTS_MCQS[(qIdx + game.title.length) % HARD_IELTS_MCQS.length], qIdx * 31 + game.title.length),
    [qIdx, game.title]
  );

  useEffect(() => {
    if (done) return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setDone(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [done]);

  const handleAnswer = (idx: number) => {
    if (done || pickedIdx !== null) return;
    setPickedIdx(idx);
    if (idx === q.correct) {
      sound.playSuccess();
      const nextProg = progress + 1;
      setProgress(nextProg);
      setStreak((s) => s + 1);
      setFeedback(`✓ Ajoyib! ${q.explanation}`);
      if (nextProg >= totalRounds) {
        setDone(true);
        onWin(160 + streak * 15, `${game.title} Band 9 g'alabasi!`);
      }
    } else {
      sound.playError();
      setStreak(0);
      setFeedback(`✗ Xato! ${q.explanation}`);
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-black">
          <span className="flex items-center gap-1.5 text-cyan-600 dark:text-cyan-400">
            <Timer className="w-4 h-4" /> {timeLeft}s
          </span>
          <span className="text-amber-500">🔥 Seriya: {streak}x</span>
          <span>Bosqich: {progress}/{totalRounds}</span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-300" style={{ width: `${(progress / totalRounds) * 100}%` }} />
        </div>
      </div>

      {done ? (
        <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800 text-center space-y-3 border border-slate-200 dark:border-slate-700">
          <div className="text-4xl">{progress >= totalRounds ? '🏆' : '⏱️'}</div>
          <h4 className="text-xl font-black text-slate-900 dark:text-white">
            {progress >= totalRounds ? `${game.title} muvaffaqiyatli yakunlandi!` : `Vaqt tugadi! ${progress}/${totalRounds} bosqich bajarildi.`}
          </h4>
          <button onClick={() => { setProgress(0); setStreak(0); setTimeLeft(60); setPickedIdx(null); setFeedback(null); setDone(false); setQIdx((p) => p + 1); }} className="px-5 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-black text-xs cursor-pointer">
            Qayta o&apos;ynash
          </button>
        </div>
      ) : (
        <McqCard q={q} pickedIdx={pickedIdx} feedback={feedback} onAnswer={handleAnswer} onNext={() => { setPickedIdx(null); setFeedback(null); setQIdx((p) => p + 1); }} />
      )}
    </div>
  );
}

/* SHARED HARD IELTS MCQ CARD */
function McqCard({
  q,
  pickedIdx,
  badgeText,
  feedback,
  onAnswer,
  onNext,
  nextLabel = 'Keyingi savol',
}: {
  q: { prompt: string; options: string[]; correct: number; explanation: string; category: string };
  pickedIdx: number | null;
  badgeText?: string;
  feedback: string | null;
  onAnswer: (idx: number) => void;
  onNext?: () => void;
  nextLabel?: string;
}) {
  const answered = pickedIdx !== null;
  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">{q.category}</span>
        {badgeText && <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300 font-black">{badgeText}</span>}
      </div>
      <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-relaxed">{q.prompt}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {q.options.map((opt, i) => {
          const isPicked = pickedIdx === i;
          const isTrue = i === q.correct;
          let cls = 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-cyan-500 hover:bg-cyan-500/10';
          if (answered) {
            if (isTrue) {
              cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200';
            } else if (isPicked) {
              cls = 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-200';
            } else {
              cls = 'border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 text-slate-400 opacity-70';
            }
          }
          return (
            <button
              key={i}
              disabled={answered}
              onClick={() => onAnswer(i)}
              className={`p-3.5 rounded-2xl border-2 text-xs sm:text-sm font-bold text-left transition-all ${answered ? 'cursor-default' : 'cursor-pointer'} ${cls}`}
            >
              {String.fromCharCode(65 + i)}) {opt}
            </button>
          );
        })}
      </div>
      {feedback && (
        <div className={`p-3.5 rounded-2xl border text-xs font-medium ${pickedIdx === q.correct ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200' : 'bg-rose-500/10 border-rose-500/30 text-rose-900 dark:text-rose-200'}`}>
          {feedback}
        </div>
      )}
      {onNext && (
        <div className="flex justify-end">
          <button
            onClick={() => { sound.playClick(); onNext(); }}
            className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-black text-xs flex items-center gap-1.5 cursor-pointer hover:brightness-105"
          >
            <span>{nextLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
