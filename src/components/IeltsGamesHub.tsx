'use client';

import React, { useState } from 'react';
import { BrainCircuit, Flame, Lock, Crown } from 'lucide-react';
import { IELTS_GAMES_CATALOG, IeltsGameMeta } from '@/data/ielts-games-data';
import IeltsGameModal from '@/components/IeltsGameModal';
import { useGamification } from '@/lib/xp-store';
import { sound } from '@/lib/sound';
import { useLanguage } from '@/lib/i18n';
import { YuBookEmblem } from '@/components/YuLogo';

const GAME_CARD_BACKGROUNDS = [
  'linear-gradient(135deg, #3B82F6, #1D4ED8)',
  'linear-gradient(135deg, #EC4899, #DB2777)',
  'linear-gradient(135deg, #F59E0B, #D97706)',
  'linear-gradient(135deg, #10B981, #059669)',
  'linear-gradient(135deg, #6366F1, #4F46E5)',
  'linear-gradient(135deg, #14B8A6, #0F766E)',
  'linear-gradient(135deg, #4F46E5, #4338CA)',
  'linear-gradient(135deg, #0EA5E9, #0284C7)',
  'linear-gradient(135deg, #10B981, #059669)',
  'linear-gradient(135deg, #8B5CF6, #7C3AED)',
  'linear-gradient(135deg, #06B6D4, #0284C7)',
  'linear-gradient(135deg, #F97316, #EA580C)',
  'linear-gradient(135deg, #EF4444, #B91C1C)',
  'linear-gradient(135deg, #6366F1, #4338CA)',
  'linear-gradient(135deg, #10B981, #047857)',
  'linear-gradient(135deg, #0891B2, #155E75)',
  'linear-gradient(135deg, #7C3AED, #5B21B6)',
  'linear-gradient(135deg, #2563EB, #1E40AF)',
  'linear-gradient(135deg, #0F766E, #134E4A)',
  'linear-gradient(135deg, #EA580C, #9A3412)',
];

export default function IeltsGamesHub() {
  const { tx } = useLanguage();
  const { activePlan, quota } = useGamification();
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState<string>('tug_of_war');
  const [filterMode, setFilterMode] = useState<'all' | 'free' | 'pro'>('all');

  const hasPro = activePlan === 'pro' || activePlan === 'premium';

  const isGameLockedByPlan = (game: IeltsGameMeta) => {
    if (quota.fullAccess) return false;
    const globalIdx = IELTS_GAMES_CATALOG.findIndex((x) => x.id === game.id);
    if (globalIdx >= quota.maxGames) return true;
    return Boolean(game.isPro) && !hasPro;
  };

  const filteredGames = IELTS_GAMES_CATALOG.filter((g) => {
    if (filterMode === 'pro') return Boolean(g.isPro);
    if (filterMode === 'free') return !g.isPro;
    return true;
  });

  const handleLaunchGame = (game: IeltsGameMeta) => {
    sound.playClick();
    setSelectedGameId(game.id);
    setModalOpen(true);
  };

  return (
    <section id="ielts-games-hub" className="yu-learning-section">
      <IeltsGameModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialGameId={selectedGameId}
      />

      <div className="max-w-7xl mx-auto">
        {/* Section Header + Filter Pills */}
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-5 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/25 text-xs font-black uppercase tracking-wider mb-3">
              <BrainCircuit className="w-4 h-4" />
              <span>{tx('IELTS Band 8.5–9.0 Akademik Laboratoriyalar (C1–C2)', 'Академические тренажёры IELTS Band 8.5–9.0', 'IELTS Band 8.5–9.0 Academic Skill Labs')}</span>
            </div>
            <h2 className="yu-learning-heading">
              {tx('20 ta Interaktiv IELTS & C2 Trenajyorlar', '20 Интерактивных тренажёров IELTS & C2', '20 Interactive IELTS & C2 Skill Labs')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-2xl">
              {tx(
                `Cambridge darajasidagi leksika, TFNG, inversiya va Band 9 coherence modullari. Joriy tarifingizda ${quota.fullAccess ? 20 : Math.min(20, quota.maxGames)}/20 ta modul ochiq.`,
                `Академическая лексика, TFNG, инверсия и логика Band 9. На вашем тарифе доступно ${quota.fullAccess ? 20 : Math.min(20, quota.maxGames)}/20 модулей.`,
                `Cambridge-grade vocabulary, TFNG, grammar inversion, and Band 9 coherence labs. ${quota.fullAccess ? 20 : Math.min(20, quota.maxGames)}/20 labs unlocked on your current plan.`
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 xl:shrink-0">
            <div className="inline-flex flex-wrap gap-1 p-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-xs">
              <button
                type="button"
                aria-pressed={filterMode === 'all'}
              onClick={() => { sound.playClick(); setFilterMode('all'); }}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                  filterMode === 'all'
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tx('Barchasi (20)', 'Все (20)', 'All (20)')}
              </button>
              <button
                type="button"
                aria-pressed={filterMode === 'free'}
              onClick={() => { sound.playClick(); setFilterMode('free'); }}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                  filterMode === 'free'
                    ? 'bg-emerald-500 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tx('Bepul (12)', 'Бесплатные (12)', 'Free (12)')}
              </button>
              <button
                type="button"
                aria-pressed={filterMode === 'pro'}
              onClick={() => { sound.playClick(); setFilterMode('pro'); }}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer inline-flex items-center gap-1 ${
                  filterMode === 'pro'
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black shadow-sm'
                    : 'text-amber-600 dark:text-amber-400 hover:bg-amber-500/10'
                }`}
              >
                <Crown className="w-3.5 h-3.5" />
                <span>PRO (8)</span>
              </button>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25 text-xs font-bold">
              <Flame className="w-4 h-4" />
              <span>{tx('C1–C2 Daraja', 'Уровень C1–C2', 'C1–C2 Level')}</span>
            </span>
          </div>
        </div>

        {/* Sleek Executive Academic Labs Grid (20/12/8 divide cleanly into 2 & 4 cols with 0 trailing blanks) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5 gap-5">
          {filteredGames.map((game) => {
            const isLocked = isGameLockedByPlan(game);
            const gameIndex = IELTS_GAMES_CATALOG.findIndex((item) => item.id === game.id);
            const statusLabel = isLocked ? (game.isPro ? 'PRO' : 'YOPIQ') : game.badge;

            return (
              <button
                key={game.id}
                type="button"
                onClick={() => handleLaunchGame(game)}
                className="group relative overflow-hidden rounded-[26px] px-5 pb-6 pt-7 text-center text-white shadow-lg hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-200 flex flex-col items-center min-h-[250px] cursor-pointer border border-white/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300"
                style={{ background: GAME_CARD_BACKGROUNDS[gameIndex % GAME_CARD_BACKGROUNDS.length] }}
              >
                <span className={`absolute -right-1 top-0 rounded-bl-3xl rounded-tr-[25px] px-5 py-2 text-sm font-black shadow-md ${
                  isLocked || game.isPro
                    ? 'bg-amber-400 text-slate-950'
                    : game.badge === '• Jonli'
                    ? 'bg-rose-600 text-white'
                    : 'bg-emerald-700 text-white'
                }`}>
                  {isLocked && !game.isPro ? <Lock className="mr-1 inline h-3.5 w-3.5" /> : null}
                  {isLocked && !game.isPro ? tx('YOPIQ', 'ЗАКРЫТО', 'LOCKED') : statusLabel}
                </span>

                <div className="mt-1 flex h-[104px] w-[104px] items-center justify-center rounded-[30px] border-2 border-white/50 bg-white/20 p-4 shadow-xl backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-2">
                  <YuBookEmblem className="h-full w-full drop-shadow-md" />
                </div>

                <div className="mt-4 flex flex-1 flex-col items-center gap-1.5">
                  {game.leftBadge && <span className="text-[10px] font-black uppercase tracking-widest text-white/75">{game.leftBadge}</span>}
                  <h3 className="text-lg font-black tracking-tight leading-snug drop-shadow-sm">
                    {game.title}
                  </h3>
                  <p className="text-sm text-white/85 leading-relaxed line-clamp-2">
                    {game.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
