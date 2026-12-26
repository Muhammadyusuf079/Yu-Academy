'use client';

import React from 'react';

interface YuEmblemProps {
  className?: string;
}

/** Compact YU monogram and open-book mark used across the YU Academy brand. */
export function YuBookEmblem({ className = 'w-full h-full' }: YuEmblemProps) {
  return (
    <img
      src="/brand/yu-academy-mark.png"
      className={`${className} object-contain`}
      alt="YU Academy"
      draggable={false}
    />
  );
}

interface YuLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showBadge?: boolean;
  showSubtitle?: boolean;
  className?: string;
}

export default function YuLogo({
  size = 'md',
  showBadge = true,
  showSubtitle = true,
  className = '',
}: YuLogoProps) {
  const iconDimensions = {
    sm: { box: 'w-9 h-9', text: 'text-sm', sub: 'text-[10px]' },
    md: { box: 'w-11 h-11 sm:w-12 sm:h-12', text: 'text-base sm:text-lg xl:text-xl font-black', sub: 'text-[11px]' },
    lg: { box: 'w-14 h-14', text: 'text-2xl', sub: 'text-xs' },
  }[size];

  return (
    <div className={`flex items-center gap-3 group select-none ${className}`}>
      <div className={`relative ${iconDimensions.box} rounded-2xl bg-white border border-[#6F90A2]/40 p-0.5 shadow-md group-hover:scale-105 transition-all duration-300 shrink-0 overflow-hidden`}>
        <YuBookEmblem />
      </div>

      <div>
        <div className="flex items-center gap-1.5">
          <span
            className={`${iconDimensions.text} font-extrabold tracking-[0.07em] text-black dark:text-white group-hover:text-[#5B8197] dark:group-hover:text-white transition-colors`}
            style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
          >
            YU ACADEMY
          </span>
          {showBadge && (
            <span className="px-1.5 py-0.5 text-[9px] font-black tracking-wider uppercase bg-[#6F90A2]/15 text-[#496A7D] dark:text-[#A9C6D6] border border-[#6F90A2]/35 rounded-md">
              2026
            </span>
          )}
        </div>
        {showSubtitle && (
          <p className={`${iconDimensions.sub} font-medium text-slate-500 dark:text-slate-400 tracking-wide hidden sm:block`}>
            Digital SAT &amp; IELTS Ecosystem
          </p>
        )}
      </div>
    </div>
  );
}
