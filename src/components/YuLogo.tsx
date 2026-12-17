'use client';

import React from 'react';

interface YuEmblemProps {
  className?: string;
}

/** Compact YU monogram and open-book mark used across the YU Academy brand. */
export function YuBookEmblem({ className = 'w-full h-full' }: YuEmblemProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      className={className}
      role="img"
      aria-label="YU Academy"
    >
      <rect x="16" y="16" width="480" height="480" rx="132" fill="#0E1E40" />
      <text
        x="256"
        y="274"
        textAnchor="middle"
        fill="#F8FAFC"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="174"
        fontWeight="700"
        letterSpacing="-14"
      >
        YU
      </text>
      <path d="M88 326c60-25 116-20 168 9v89c-52-28-108-32-168-9v-89Z" fill="#F8FAFC" />
      <path d="M256 335c52-29 108-34 168-9v89c-60-23-116-19-168 9v-89Z" fill="#77D8C3" />
      <path d="M256 337v86" fill="none" stroke="#F2C66D" strokeLinecap="round" strokeWidth="12" />
    </svg>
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
