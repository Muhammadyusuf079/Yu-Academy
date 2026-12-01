'use client';

import React from 'react';

interface YuEmblemProps {
  className?: string;
}

/**
 * Inline vector brand mark matching the official YU Academy Navy Reader-with-Book emblem.
 */
export function YuBookEmblem({ className = 'w-full h-full' }: YuEmblemProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      className={className}
      aria-label="YU Academy Logo"
    >
      <rect x="8" y="8" width="496" height="496" rx="112" fill="#FFFFFF" />
      <g strokeLinejoin="round" strokeLinecap="round">
        <path
          d="M 164 268 C 176 220 214 198 256 198 C 298 198 336 220 348 268 Z"
          fill="#0E1E40"
        />
        <circle cx="256" cy="144" r="56" fill="#0E1E40" stroke="#FFFFFF" strokeWidth="12" />
        <path
          d="M 256 244 C 216 225 172 222 128 236 L 140 376 C 180 364 220 368 256 390 C 292 368 332 364 372 376 L 384 236 C 340 222 296 225 256 244 Z"
          fill="#0E1E40"
          stroke="#FFFFFF"
          strokeWidth="14"
        />
        <circle cx="136" cy="306" r="24" fill="#0E1E40" stroke="#FFFFFF" strokeWidth="10" />
        <circle cx="376" cy="306" r="24" fill="#0E1E40" stroke="#FFFFFF" strokeWidth="10" />
      </g>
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
            className={`${iconDimensions.text} font-extrabold tracking-[0.07em] text-[#0E1E40] dark:text-[#8FB0C3] group-hover:text-[#5B8197] dark:group-hover:text-white transition-colors`}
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
