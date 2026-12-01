'use client';

import React, { useState } from 'react';
import { Gamepad2, Sparkles, Flame, Trophy } from 'lucide-react';
import { IELTS_GAMES_CATALOG, IeltsGameMeta } from '@/data/ielts-games-data';
import IeltsGameModal from '@/components/IeltsGameModal';
import { sound } from '@/lib/sound';

export default function IeltsGamesHub() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedGameId, setSelectedGameId] = useState<string>('tug_of_war');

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
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25 text-xs font-black uppercase tracking-wider mb-3">
              <Gamepad2 className="w-4 h-4" />
              <span>IELTS Band 8.5–9.0 O&apos;yinlar Arenasi (C1–C2 Hard)</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
              17 ta Interaktiv IELTS O&apos;yinlari
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-2 max-w-2xl">
              Har bir o&apos;yin yuqori darajadagi IELTS C1–C2 akademik lug&apos;ati, inversiya grammatikasi, Cambridge Listening tuzoqlari va Band 9 paragraf mantiqiga asoslangan.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25 text-xs font-bold">
              <Flame className="w-4 h-4" />
              <span>Qiyin Daraja (Band 7.5–9.0)</span>
            </span>
          </div>
        </div>

        {/* Vibrant Topqir-style 5-Column Colorful Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
          {IELTS_GAMES_CATALOG.map((game) => (
            <button
              key={game.id}
              type="button"
              onClick={() => handleLaunchGame(game)}
              style={{ background: game.bgCss }}
              className="group relative rounded-[24px] p-4 sm:p-5 text-white text-center shadow-lg hover:shadow-2xl hover:-translate-y-1.5 active:scale-[0.98] transition-all duration-200 flex flex-col items-center justify-between min-h-[205px] sm:min-h-[225px] overflow-hidden cursor-pointer border border-white/20"
            >
              {/* Soft Ambient Shine */}
              <div className="absolute -top-10 -left-10 w-28 h-28 rounded-full bg-white/15 blur-xl pointer-events-none group-hover:scale-125 transition-transform" />

              {/* Top-left optional tag (3D / HARD / C1-C2) */}
              {game.leftBadge && (
                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-slate-950/75 text-white text-[10px] font-black tracking-wide shadow-sm">
                  {game.leftBadge}
                </span>
              )}

              {/* Top-right pill badge (BEPUL / • Jonli / PRO) */}
              <span
                className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wide shadow-sm ${
                  game.badge === '• Jonli'
                    ? 'bg-rose-600 text-white'
                    : game.badge === 'PRO'
                    ? 'bg-amber-900/90 text-amber-200 border border-amber-400/40'
                    : 'bg-emerald-950/75 text-emerald-100'
                }`}
              >
                {game.badge}
              </span>

              {/* Center Mascot/Graphic Emblem */}
              <div className="mt-6 mb-2 relative flex items-center justify-center">
                <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center shadow-inner group-hover:scale-110 transition-transform duration-200">
                  <span className="text-4xl sm:text-5xl drop-shadow-md select-none">{game.emoji}</span>
                </div>
                <span className="absolute -bottom-1.5 -right-2 w-7 h-7 rounded-full bg-white text-sm flex items-center justify-center shadow-md">
                  {game.accentEmoji}
                </span>
              </div>

              {/* Title & Subtitle */}
              <div className="w-full pt-1">
                <h3 className="text-sm sm:text-base font-black tracking-tight text-white leading-tight drop-shadow-sm">
                  {game.title}
                </h3>
                <p className="text-[11px] text-white/90 font-medium mt-1 leading-snug line-clamp-2">
                  {game.subtitle}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
