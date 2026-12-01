'use client';

import React from 'react';
import Image from 'next/image';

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
    sm: { width: 34, height: 34, box: 'w-8 h-8', text: 'text-sm', sub: 'text-[10px]' },
    md: { width: 44, height: 44, box: 'w-10 h-10 sm:w-11 sm:h-11', text: 'text-base sm:text-lg xl:text-xl font-black', sub: 'text-[11px]' },
    lg: { width: 56, height: 56, box: 'w-14 h-14', text: 'text-2xl', sub: 'text-xs' },
  }[size];

  return (
    <div className={`flex items-center gap-3 group select-none ${className}`}>
      {/* Official YU Academy Reader Emblem */}
      <div className={`relative ${iconDimensions.box} rounded-2xl bg-white border border-slate-200 dark:border-slate-700 p-0.5 shadow-md group-hover:scale-105 transition-all duration-300 shrink-0 overflow-hidden`}>
        <Image
          src="/icons/icon.svg"
          alt="YU Academy Official Logo"
          width={iconDimensions.width}
          height={iconDimensions.height}
          className="w-full h-full object-contain"
          priority
        />
      </div>

      {/* Typography matching brand aesthetic */}
      <div>
        <div className="flex items-center gap-1.5">
          <span
            className={`${iconDimensions.text} font-extrabold tracking-[0.06em] text-[#0E1E40] dark:text-[#8FB0C3] group-hover:text-[#5B8197] dark:group-hover:text-cyan-300 transition-colors`}
            style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
          >
            YU ACADEMY
          </span>
          {showBadge && (
            <span className="px-1.5 py-0.5 text-[9px] font-black tracking-wider uppercase bg-[#6F90A2]/15 text-[#496A7D] dark:text-[#96B9CC] border border-[#6F90A2]/30 rounded-md">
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
