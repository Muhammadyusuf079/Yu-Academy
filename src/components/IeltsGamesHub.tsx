'use client';

import React, { useState } from 'react';
import { BrainCircuit, Flame, Lock, Crown, Sparkles, ArrowRight } from 'lucide-react';
import { IELTS_GAMES_CATALOG, IeltsGameMeta } from '@/data/ielts-games-data';
import IeltsGameModal from '@/components/IeltsGameModal';
import { useGamification } from '@/lib/xp-store';
import { sound } from '@/lib/sound';
import { useLanguage } from '@/lib/i18n';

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
    <section id="ielts-games-hub" className="w-full py-14 sm:py-16">
      <IeltsGameModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        initialGameId={selectedGameId}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header + Filter Pills */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/25 text-xs font-black uppercase tracking-wider mb-3">
              <BrainCircuit className="w-4 h-4" />
              <span>{tx('IELTS Band 8.5–9.0 Akademik Laboratoriyalar (C1–C2)', 'Академические тренажёры IELTS Band 8.5–9.0', 'IELTS Band 8.5–9.0 Academic Skill Labs')}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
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

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="inline-flex p-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-xs">
              <button
                type="button"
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredGames.map((game) => {
            const isLocked = isGameLockedByPlan(game);

            return (
              <button
                key={game.id}
                type="button"
                onClick={() => handleLaunchGame(game)}
                className={`group relative rounded-2xl p-5 bg-white dark:bg-slate-900 text-left shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between min-h-[176px] overflow-hidden cursor-pointer border ${
                  isLocked
                    ? 'border-slate-200 dark:border-slate-800 opacity-90'
                    : game.isPro
                    ? 'border-amber-500/40 hover:border-amber-400'
                    : 'border-slate-200 dark:border-slate-800 hover:border-cyan-500/60'
                }`}
              >
                {/* Top sleek gradient hairline accent */}
                <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: game.bgCss }} />

                <div className="flex items-start justify-between gap-3 pt-1">
                  <div
                    style={{ background: game.bgCss }}
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shadow-md border border-white/15 shrink-0 group-hover:scale-105 transition-transform"
                  >
                    <span className="select-none">{game.emoji}</span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap justify-end">
                    {game.leftBadge && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-black tracking-wide uppercase">
                        {game.leftBadge}
                      </span>
                    )}
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-black tracking-wide inline-flex items-center gap-1 uppercase ${
                        isLocked
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30'
                          : game.isPro
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                      }`}
                    >
                      {isLocked ? (
                        <>
                          <Lock className="w-2.5 h-2.5" />
                          <span>{hasPro ? 'VIP' : game.isPro ? 'PRO' : 'PLUS+'}</span>
                        </>
                      ) : game.isPro ? (
                        <>
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>PRO</span>
                        </>
                      ) : (
                        tx('OCHIQ', 'ОТКРЫТО', 'OPEN')
                      )}
                    </span>
                  </div>
                </div>

                {/* Title, Subtitle & Action */}
                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm sm:text-base font-black tracking-tight text-slate-900 dark:text-white leading-snug">
                      {game.title}
                    </h3>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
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
