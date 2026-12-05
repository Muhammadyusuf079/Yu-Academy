'use client';

import React, { useState } from 'react';
import { Gamepad2, Flame, Lock, Crown, Sparkles } from 'lucide-react';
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
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25 text-xs font-black uppercase tracking-wider mb-3">
              <Gamepad2 className="w-4 h-4" />
              <span>{tx("IELTS Band 8.5–9.0 O'yinlar Arenasi (C1–C2 Hard)", 'Арена игр IELTS Band 8.5–9.0 (C1–C2 Hard)', 'IELTS Band 8.5–9.0 Games Arena (C1–C2 Hard)')}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              {tx("17 ta Interaktiv IELTS O'yinlari", '17 Интерактивных игр IELTS', '17 Interactive IELTS Games')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-2xl">
              {tx(
                'Har bir o‘yin boshida aniq yo‘riqnoma (“Qanday o‘ynaladi?”) beriladi. 5 ta maxsus PRO O‘yin esa Pro / VIP obunachilar uchun yanada boyitilgan!',
                'В начале каждой игры есть понятная инструкция («Как играть?»). 5 специальных PRO-игр открыты для подписчиков Pro и VIP!',
                'Each game starts with clear instructions. Five exclusive PRO games are unlocked for Pro / VIP subscribers!'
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
                {tx('Barchasi (17)', 'Все (17)', 'All (17)')}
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
                <span>PRO (5)</span>
              </button>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25 text-xs font-bold">
              <Flame className="w-4 h-4" />
              <span>{tx('C1–C2 Daraja', 'Уровень C1–C2', 'C1–C2 Level')}</span>
            </span>
          </div>
        </div>

        {/* Vibrant Modern 3D Topqir-style Colorful Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
          {filteredGames.map((game) => {
            const isLocked = isGameLockedByPlan(game);

            return (
              <button
                key={game.id}
                type="button"
                onClick={() => handleLaunchGame(game)}
                style={{ background: game.bgCss }}
                className={`group relative rounded-[26px] p-4 sm:p-5 text-white text-center shadow-lg hover:shadow-2xl hover:-translate-y-1.5 active:scale-[0.98] transition-all duration-200 flex flex-col items-center justify-between min-h-[215px] sm:min-h-[232px] overflow-hidden cursor-pointer border ${
                  game.isPro || isLocked ? 'border-amber-300/60 ring-2 ring-amber-400/25' : 'border-white/25'
                }`}
              >
                {/* Top gloss reflection & ambient orb */}
                <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/20 to-transparent pointer-events-none" />
                <div className="absolute -bottom-10 -right-10 w-28 h-28 rounded-full bg-black/15 blur-xl pointer-events-none" />

                {/* Top-left tag (3D / HARD / C1-C2 / BAND 9) */}
                {game.leftBadge && (
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-slate-950/75 backdrop-blur-sm text-white text-[10px] font-black tracking-wide shadow-sm border border-white/15">
                    {game.leftBadge}
                  </span>
                )}

                {/* Top-right pill badge (BEPUL / • Jonli / 🔒 PRO / VIP) */}
                <span
                  className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wide shadow-sm inline-flex items-center gap-1 ${
                    isLocked
                      ? 'bg-slate-950/85 text-amber-300 border border-amber-400/50'
                      : game.isPro
                      ? 'bg-amber-400 text-slate-950'
                      : game.badge === '• Jonli'
                      ? 'bg-rose-600 text-white'
                      : 'bg-emerald-950/75 text-emerald-100'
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
                      <span>PRO OCHIQ</span>
                    </>
                  ) : (
                    game.badge
                  )}
                </span>

                {/* Center Elevated Glass Pod */}
                <div className="mt-7 mb-2 relative flex items-center justify-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/20 backdrop-blur-md border border-white/35 flex items-center justify-center shadow-[0_8px_20px_rgba(0,0,0,0.18)] group-hover:scale-110 group-hover:rotate-2 transition-all duration-200">
                    <span className="text-4xl sm:text-5xl drop-shadow-md select-none">{game.emoji}</span>
                  </div>
                  <span className="absolute -bottom-1.5 -right-2 w-7 h-7 rounded-full bg-white text-sm flex items-center justify-center shadow-md border border-slate-100">
                    {isLocked ? '🔒' : game.accentEmoji}
                  </span>
                </div>

                {/* Title & Subtitle */}
                <div className="w-full pt-1 relative z-10">
                  <h3 className="text-sm sm:text-base font-black tracking-tight text-white leading-tight drop-shadow-sm">
                    {game.title}
                  </h3>
                  <p className="text-[11px] text-white/90 font-medium mt-1 leading-snug line-clamp-2">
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
