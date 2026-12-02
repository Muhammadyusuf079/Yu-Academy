'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Calculator,
  BookOpen,
  Award,
  ArrowRight,
  Sigma,
  Sparkles,
  CheckCircle2,
  Zap,
  Target,
  Clock,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import DesmosModal from '@/components/DesmosModal';
import FormulaSheetModal from '@/components/FormulaSheetModal';
import DictionaryModal from '@/components/DictionaryModal';
import ShadowingModal from '@/components/ShadowingModal';
import AiSpeakingPartnerModal from '@/components/AiSpeakingPartnerModal';
import IeltsGameModal from '@/components/IeltsGameModal';
import { sound } from '@/lib/sound';

const CURATED_SAT_MOCKS = [
  {
    pkg: 'sat-math-pkg-1',
    cat: 'math',
    badge: 'Math #1 • Full Mock',
    title: 'Digital SAT Math Adaptive Simulation #1',
    meta: '44 savol • Discriminant, Parabolas & Circles • 35 daq',
    color: 'border-cyan-500/30 hover:border-cyan-500',
  },
  {
    pkg: 'sat-math-pkg-2',
    cat: 'math',
    badge: 'Math #2 • Hard Module 2',
    title: 'SAT Math Hard Module 2: Non-Linear & Tangents',
    meta: '44 savol • Desmos Regression & Grid-In • 35 daq',
    color: 'border-cyan-500/30 hover:border-cyan-500',
  },
  {
    pkg: 'sat-math-pkg-3',
    cat: 'math',
    badge: 'Math #3 • Exponential',
    title: 'College Board 2026 Exponential & Growth Models #3',
    meta: '44 savol • Fractional Exponents & Systems • 35 daq',
    color: 'border-sky-500/30 hover:border-sky-500',
  },
  {
    pkg: 'sat-math-pkg-4',
    cat: 'math',
    badge: 'Math #4 • Geometry',
    title: 'SAT Geometry, Radian Sectors & Trigonometry #4',
    meta: '44 savol • Inscribed Solids & Sin/Cos Traps • 35 daq',
    color: 'border-cyan-500/30 hover:border-cyan-500',
  },
  {
    pkg: 'sat-math-pkg-5',
    cat: 'math',
    badge: 'Math #5 • Polynomials',
    title: 'Polynomial Remainder & Rational Asymptotes #5',
    meta: '44 savol • Extreme Algebra & Complex Forms • 35 daq',
    color: 'border-sky-500/30 hover:border-sky-500',
  },
  {
    pkg: 'sat-math-pkg-6',
    cat: 'math',
    badge: 'Math #6 • Statistics',
    title: 'Margin of Error, Standard Deviation & Tables #6',
    meta: '44 savol • Hard Data Analysis • 35 daq',
    color: 'border-cyan-500/30 hover:border-cyan-500',
  },
  {
    pkg: 'sat-rw-pkg-1',
    cat: 'rw',
    badge: 'R&W #1 • Bluebook Official',
    title: 'SAT Reading & Writing Full Simulation #1',
    meta: '54 savol • Craft, Structure & Logic • 32 daq',
    color: 'border-indigo-500/30 hover:border-indigo-500',
  },
  {
    pkg: 'sat-rw-pkg-2',
    cat: 'rw',
    badge: 'R&W #2 • Dual Passages',
    title: 'Information & Ideas: Cross-Text Synthesis #2',
    meta: '54 savol • Scientific Evidence & Inference • 32 daq',
    color: 'border-indigo-500/30 hover:border-indigo-500',
  },
  {
    pkg: 'sat-rw-pkg-3',
    cat: 'rw',
    badge: 'R&W #3 • Hard Module 2',
    title: 'Standard English Conventions: Punctuation Boundaries #3',
    meta: '54 savol • Semicolons, Em-Dashes & Agreement • 32 daq',
    color: 'border-purple-500/30 hover:border-purple-500',
  },
  {
    pkg: 'sat-rw-pkg-4',
    cat: 'rw',
    badge: 'R&W #4 • Rhetoric',
    title: 'Expression of Ideas & Transitions Masterclass #4',
    meta: '54 savol • Research Notes & Logical Flow • 32 daq',
    color: 'border-indigo-500/30 hover:border-indigo-500',
  },
  {
    pkg: 'sat-rw-pkg-5',
    cat: 'rw',
    badge: 'R&W #5 • Vocabulary',
    title: 'High-Register Words in Academic Contexts #5',
    meta: '54 savol • Hard Lexical Nuances • 32 daq',
    color: 'border-purple-500/30 hover:border-purple-500',
  },
  {
    pkg: 'sat-rw-pkg-6',
    cat: 'rw',
    badge: 'R&W #6 • Modifiers',
    title: 'Dangling Participles, Parallelism & Quantitative #6',
    meta: '54 savol • Hard Module 2 Drills • 32 daq',
    color: 'border-indigo-500/30 hover:border-indigo-500',
  },
];

export default function SatPage() {
  const [desmosOpen, setDesmosOpen] = useState(false);
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [dictOpen, setDictOpen] = useState(false);
  const [shadowingOpen, setShadowingOpen] = useState(false);
  const [speakingOpen, setSpeakingOpen] = useState(false);
  const [gamesOpen, setGamesOpen] = useState(false);
  const [trackFilter, setTrackFilter] = useState<'all' | 'math' | 'rw'>('all');

  const filteredMocks = CURATED_SAT_MOCKS.filter(
    (item) => trackFilter === 'all' || item.cat === trackFilter
  );

  const satTracks = [
    {
      title: 'Digital SAT Math (Hard Module 2)',
      badge: '44 Qiyin Savol • 800 Ball',
      desc: 'Adaptive Module 1 & Hard Module 2 formatida algebra, geometriya, trigonometriya, Desmos grafik savollari va Grid-In topshiriqlar.',
      href: '/tests?exam=sat_math',
      icon: Calculator,
      gradient: 'from-cyan-500 to-blue-600',
      cta: 'Math Mockni Boshlash',
    },
    {
      title: 'SAT Reading & Writing (Bluebook)',
      badge: '54 Savol • 800 Ball',
      desc: 'Craft & Structure, Information & Ideas, Standard English Conventions va Rhetorical Synthesis bo‘limlari bo‘yicha to‘liq imtihon.',
      href: '/tests?exam=sat_rw',
      icon: BookOpen,
      gradient: 'from-indigo-500 to-purple-600',
      cta: 'Reading & Writingni Boshlash',
    },
    {
      title: 'O‘rnatilgan Desmos Kalkulyatori',
      badge: '100% Oflayn HTML5',
      desc: 'Imtihon paytida tenglamalar sistemasi, parabola uchlari, ildizlar va slider funksiyalarini bir soniyada chizuvchi Desmos studiyasi.',
      href: '#desmos',
      icon: Target,
      gradient: 'from-sky-500 to-cyan-600',
      cta: 'Desmosni Ochish',
      onClick: () => setDesmosOpen(true),
    },
    {
      title: 'Rasmiy SAT Formula Varaqasi',
      badge: 'College Board Reference',
      desc: 'Doira tenglamasi, maxsus uchburchaklar (30-60-90, 45-45-90), hajm formulalari va diskriminant qoidalari bir joyda.',
      href: '#formulas',
      icon: Sigma,
      gradient: 'from-amber-500 to-orange-600',
      cta: 'Formulalarni Ko‘rish',
      onClick: () => setFormulaOpen(true),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col overflow-x-clip transition-colors duration-200">
      <DesmosModal isOpen={desmosOpen} onClose={() => setDesmosOpen(false)} />
      <FormulaSheetModal isOpen={formulaOpen} onClose={() => setFormulaOpen(false)} />
      <DictionaryModal isOpen={dictOpen} onClose={() => setDictOpen(false)} />
      <ShadowingModal isOpen={shadowingOpen} onClose={() => setShadowingOpen(false)} />
      <AiSpeakingPartnerModal isOpen={speakingOpen} onClose={() => setSpeakingOpen(false)} />
      <IeltsGameModal isOpen={gamesOpen} onClose={() => setGamesOpen(false)} />

      <Navbar
        onOpenDictionary={() => setDictOpen(true)}
        onOpenShadowing={() => setShadowingOpen(true)}
        onOpenDesmos={() => setDesmosOpen(true)}
        onOpenFormula={() => setFormulaOpen(true)}
        onOpenSpeakingAi={() => setSpeakingOpen(true)}
        onOpenIeltsGames={() => setGamesOpen(true)}
      />

      <main className="flex-1 w-full">
        {/* Hero Banner Dedicated to Digital SAT */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10">
          <div className="relative rounded-[32px] bg-gradient-to-br from-[#0E1E40] via-blue-800 to-cyan-700 p-8 sm:p-12 text-white shadow-2xl overflow-hidden">
            <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-cyan-400/20 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none" />
            <div className="relative z-10 max-w-3xl space-y-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur border border-white/25 text-xs font-black uppercase tracking-wider">
                <Award className="w-4 h-4 text-amber-300" />
                <span>Digital SAT 1600 Alohida Ekotizim (Bluebook 2026)</span>
              </span>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                Digital SAT Mock Testlar, Hard Module 2 va Desmos Simulyatori
              </h1>
              <p className="text-sm sm:text-base text-sky-50/90 leading-relaxed">
                Avval kerakli bo‘lim va test variantini tanlang — shu sahifada barcha Digital SAT Math, Reading &amp; Writing to‘plamlari, Desmos kalkulyatori va rasmiy formulalar jamlangan. 3 ta yoki undan kam xato qilsangiz +3,000 XP bonus beriladi!
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/tests?exam=sat_math"
                  onClick={() => sound.playClick()}
                  className="px-6 py-3.5 rounded-full bg-white text-[#0E1E40] font-black text-xs sm:text-sm shadow-xl hover:scale-[1.03] transition-all inline-flex items-center gap-2"
                >
                  <Calculator className="w-4 h-4 text-blue-600" />
                  <span>SAT Math Mock Boshlash</span>
                </Link>
                <Link
                  href="/tests?exam=sat_rw"
                  onClick={() => sound.playClick()}
                  className="px-6 py-3.5 rounded-full bg-slate-950/80 text-white border border-white/25 font-black text-xs sm:text-sm shadow-xl hover:bg-slate-950 transition-all inline-flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4 text-cyan-400" />
                  <span>Reading &amp; Writing Mock</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setDesmosOpen(true);
                  }}
                  className="px-6 py-3.5 rounded-full bg-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-xl hover:brightness-110 transition-all inline-flex items-center gap-2 cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Desmos Kalkulyator</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Dedicated Digital SAT Tracks */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {satTracks.map((tr) => {
              const Icon = tr.icon;
              if (tr.onClick) {
                return (
                  <button
                    key={tr.title}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      tr.onClick?.();
                    }}
                    className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-cyan-500 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all text-left flex flex-col justify-between cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${tr.gradient} text-white flex items-center justify-center shadow-md`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                          {tr.badge}
                        </span>
                      </div>
                      <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">{tr.title}</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">{tr.desc}</p>
                    </div>
                    <span className="text-xs font-black text-cyan-600 dark:text-cyan-400 inline-flex items-center gap-1">
                      <span>{tr.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                );
              }
              return (
                <Link
                  key={tr.title}
                  href={tr.href}
                  onClick={() => sound.playClick()}
                  className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-cyan-500 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${tr.gradient} text-white flex items-center justify-center shadow-md`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                        {tr.badge}
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">{tr.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">{tr.desc}</p>
                  </div>
                  <span className="text-xs font-black text-cyan-600 dark:text-cyan-400 inline-flex items-center gap-1">
                    <span>{tr.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Curated Digital SAT Mock Suite + 3,300+ Full Catalog */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-cyan-600 dark:text-cyan-400 bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/25">
                  College Board Bluebook 2026 • 3,300+ SAT Mock To&apos;plami
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-2">
                  Digital SAT Mock Testlar To&apos;plami (Bo&apos;lim va modulni tanlang)
                </h2>
              </div>

              <Link
                href="/tests?exam=sat_math"
                onClick={() => sound.playClick()}
                className="px-5 py-2.5 rounded-full bg-[#0E1E40] dark:bg-cyan-500 text-white dark:text-slate-950 font-black text-xs inline-flex items-center gap-1.5 hover:brightness-110 transition-all shadow-md"
              >
                <span>Barcha 3,300+ SAT Testlari</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Track Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: 'Barcha SAT Mocklar (12)' },
                { id: 'math', label: '📐 SAT Math (44 savol)' },
                { id: 'rw', label: '📖 Reading & Writing (54 savol)' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setTrackFilter(tab.id as 'all' | 'math' | 'rw');
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    trackFilter === tab.id
                      ? 'bg-[#0E1E40] dark:bg-cyan-500 text-white dark:text-slate-950 shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredMocks.map((item) => (
                <Link
                  key={item.pkg}
                  href={`/tests?pkg=${item.pkg}`}
                  onClick={() => sound.playClick()}
                  className={`p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border ${item.color} transition-all hover:-translate-y-0.5 hover:shadow-md flex flex-col justify-between gap-2`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
                      {item.badge}
                    </span>
                    <span className="text-[11px] font-bold text-cyan-600 dark:text-cyan-400">
                      Testni Ochish →
                    </span>
                  </div>
                  <div className="text-sm font-black text-slate-900 dark:text-white leading-snug">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {item.meta}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Digital SAT Format & Grandmaster Bonus Info */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="font-black text-slate-900 dark:text-white">Adaptive 2-Module Format</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Reading &amp; Writing (2 modul × 32 daqiqa, 54 savol) hamda Math (2 modul × 35 daqiqa, 44 savol). Har bir savol uchun darhol savol raqamiga sakrash paneli mavjud.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-black text-slate-900 dark:text-white">+3,000 XP Grandmaster Bonus</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Istalgan qiyin SAT Mock testda 3 ta yoki undan kam xato qilsangiz, yakunda avtomatik tarzda +3,000 XP va rasmiy Sertifikat olish huquqi ochiladi.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="font-black text-slate-900 dark:text-white">Qadamma-qadam Desmos Yechim</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Test tugagach har bir savol ostida algebradan tashqari &ldquo;Desmos Shortcut&rdquo; — grafik kalkulyator yordamida 10 soniyada yechish yo‘riqnomasi ochiladi.
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
