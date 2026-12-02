'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Headphones,
  BookOpen,
  PenTool,
  Mic,
  ArrowRight,
  Award,
  Sparkles,
  BrainCircuit,
  Gamepad2,
  CheckCircle2,
  Flame,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import IeltsHubSection from '@/components/IeltsHubSection';
import IeltsGamesHub from '@/components/IeltsGamesHub';
import ShadowingStudio from '@/components/ShadowingStudio';
import ShadowingModal from '@/components/ShadowingModal';
import AiSpeakingPartnerModal from '@/components/AiSpeakingPartnerModal';
import DictionaryModal from '@/components/DictionaryModal';
import IeltsGameModal from '@/components/IeltsGameModal';
import { sound } from '@/lib/sound';

export default function IeltsPage() {
  const [shadowingOpen, setShadowingOpen] = useState(false);
  const [speakingOpen, setSpeakingOpen] = useState(false);
  const [dictOpen, setDictOpen] = useState(false);
  const [gamesOpen, setGamesOpen] = useState(false);

  const ieltsTracks = [
    {
      title: 'IELTS Listening Simulation (Hard)',
      badge: 'Band 8.5–9.0 Audio',
      desc: '4 ta bo‘lim, murakkab distraktor tuzoqlar va ko‘p bosqichli javob o‘zgarishlari bilan haqiqiy Cambridge audio imtihoni.',
      href: '/tests?exam=ielts_listening',
      icon: Headphones,
      gradient: 'from-emerald-500 to-teal-600',
      cta: 'Listening Testni Boshlash',
    },
    {
      title: 'IELTS Academic Reading (Cambridge 19)',
      badge: '40 Qiyin Savol',
      desc: 'True/False/Not Given, Matching Headings va chuqur akademik inferensiya matnlari. Testdan so‘ng har bir savol yechimi bilan.',
      href: '/tests?exam=ielts_reading',
      icon: BookOpen,
      gradient: 'from-sky-500 to-blue-600',
      cta: 'Reading Testni Boshlash',
    },
    {
      title: 'IELTS Writing Task 1 & 2 (Band 9)',
      badge: 'Coherence & Lexical',
      desc: 'Akademik grafik tahlili, Hedging usullari, C2 parafraz va Band 9 insho tuzilishi bo‘yicha murakkab test topshiriqlari.',
      href: '/tests?exam=ielts_writing',
      icon: PenTool,
      gradient: 'from-purple-500 to-indigo-600',
      cta: 'Writing Testni Boshlash',
    },
    {
      title: 'AI Voice Speaking & Shadowing',
      badge: 'Jonli Mikrofon',
      desc: 'Cambridge Examiner AI bilan jonli suhbat va 200+ rasmiy gaplar ustida UK/US talaffuz mashqlari.',
      href: '#shadowing',
      icon: Mic,
      gradient: 'from-amber-500 to-orange-600',
      cta: 'AI Speakingni Ochish',
      onClick: () => setSpeakingOpen(true),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col overflow-x-clip transition-colors duration-200">
      <ShadowingModal isOpen={shadowingOpen} onClose={() => setShadowingOpen(false)} />
      <AiSpeakingPartnerModal isOpen={speakingOpen} onClose={() => setSpeakingOpen(false)} />
      <DictionaryModal isOpen={dictOpen} onClose={() => setDictOpen(false)} />
      <IeltsGameModal isOpen={gamesOpen} onClose={() => setGamesOpen(false)} />

      <Navbar
        onOpenDictionary={() => setDictOpen(true)}
        onOpenShadowing={() => setShadowingOpen(true)}
        onOpenSpeakingAi={() => setSpeakingOpen(true)}
        onOpenIeltsGames={() => setGamesOpen(true)}
      />

      <main className="flex-1 w-full">
        {/* Hero Banner Dedicated to IELTS */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10">
          <div className="relative rounded-[32px] bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-8 sm:p-12 text-white shadow-2xl overflow-hidden">
            <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none" />
            <div className="relative z-10 max-w-3xl space-y-5">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur border border-white/25 text-xs font-black uppercase tracking-wider">
                <Award className="w-4 h-4 text-amber-300" />
                <span>IELTS 8.5–9.0 Alohida Ekotizim (SAT dan alohida)</span>
              </span>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                Cambridge IELTS Tayyorgarlik, Qiyin Testlar va 17 ta O&apos;yin
              </h1>
              <p className="text-sm sm:text-base text-emerald-50/90 leading-relaxed">
                Bu yerda faqat IELTS imtihoniga oid Listening, Academic Reading, Writing va Speaking testlari, 17 ta C1–C2 darajadagi interaktiv o&apos;yinlar hamda Shadowing studiyasi jamlangan.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/tests?exam=ielts_reading"
                  onClick={() => sound.playClick()}
                  className="px-6 py-3.5 rounded-full bg-white text-emerald-800 font-black text-xs sm:text-sm shadow-xl hover:scale-[1.03] transition-all inline-flex items-center gap-2"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>IELTS Reading Mock</span>
                </Link>
                <Link
                  href="/tests?exam=ielts_listening"
                  onClick={() => sound.playClick()}
                  className="px-6 py-3.5 rounded-full bg-slate-950/80 text-white border border-white/25 font-black text-xs sm:text-sm shadow-xl hover:bg-slate-950 transition-all inline-flex items-center gap-2"
                >
                  <Headphones className="w-4 h-4 text-emerald-400" />
                  <span>IELTS Listening Mock</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    document.getElementById('ielts-games-hub')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-6 py-3.5 rounded-full bg-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-xl hover:brightness-110 transition-all inline-flex items-center gap-2 cursor-pointer"
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span>17 ta IELTS O&apos;yinlar</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Dedicated IELTS Test Tracks */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {ieltsTracks.map((tr) => {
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
                    className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all text-left flex flex-col justify-between cursor-pointer"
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
                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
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
                  className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${tr.gradient} text-white flex items-center justify-center shadow-md`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        {tr.badge}
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white mb-2">{tr.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">{tr.desc}</p>
                  </div>
                  <span className="text-xs font-black text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                    <span>{tr.cta}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Expanded Cambridge IELTS Mock Suite (15 Distinct Instant-Launch Sims + 3,000+ Catalog) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/25">
                  Cambridge 14–20 • 1,600+ Unikal IELTS Savol (1,200+ Reading)
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-2">
                  Tezkor IELTS Mock Testlar To&apos;plami (Har biri alohida matn va savollar bilan)
                </h2>
              </div>

              <Link
                href="/tests?exam=ielts_reading"
                onClick={() => sound.playClick()}
                className="px-5 py-2.5 rounded-full bg-[#0E1E40] dark:bg-emerald-500 text-white dark:text-slate-950 font-black text-xs inline-flex items-center gap-1.5 hover:brightness-110 transition-all shadow-md"
              >
                <span>Barcha 3,000+ IELTS Testlari</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {[
                { pkg: 'ielts-reading-pkg-1', badge: 'Reading #1', title: 'Cambridge 20 Hard Reading Simulation #1', meta: '40 savol • Paleoclimatology & TFNG • 60 daq', color: 'border-sky-500/30 hover:border-sky-500' },
                { pkg: 'ielts-reading-pkg-2', badge: 'Reading #2', title: 'Cambridge 19 Academic Reading #2', meta: '40 savol • Neuroplasticity & Roman Concrete • 60 daq', color: 'border-sky-500/30 hover:border-sky-500' },
                { pkg: 'ielts-reading-pkg-3', badge: 'Reading #3', title: 'Cambridge 18 Deep Reading Passage #3', meta: '40 savol • Hydrothermal Vents & Sonar • 60 daq', color: 'border-sky-500/30 hover:border-sky-500' },
                { pkg: 'ielts-reading-pkg-4', badge: 'Reading #4', title: 'Band 9.0 Extreme Inference Reading #4', meta: '40 savol • Blue Carbon & Solid-State Batteries • 60 daq', color: 'border-sky-500/30 hover:border-sky-500' },
                { pkg: 'ielts-reading-pkg-5', badge: 'Reading #5', title: 'Cambridge 20 Mixed Extreme Mock #5', meta: '40 savol • Epigenetics & Quechua Grammar • 60 daq', color: 'border-sky-500/30 hover:border-sky-500' },
                { pkg: 'ielts-reading-pkg-6', badge: 'Reading #6', title: 'Cambridge 20 Bioluminescence & Silk Road #6', meta: '40 savol • Deep-Pelagic Squid & TFNG • 60 daq', color: 'border-sky-500/30 hover:border-sky-500' },
                { pkg: 'ielts-reading-pkg-7', badge: 'Reading #7', title: 'Cambridge 19 Permafrost & Wind Turbines #7', meta: '40 savol • Headings & Summary Completion • 60 daq', color: 'border-sky-500/30 hover:border-sky-500' },
                { pkg: 'ielts-reading-pkg-8', badge: 'Reading #8', title: 'Cambridge 18 Cuneiform & Desert Badgirs #8', meta: '40 savol • Ancient Architecture & Chronobiology • 60 daq', color: 'border-sky-500/30 hover:border-sky-500' },
                { pkg: 'ielts-reading-pkg-9', badge: 'Reading #9', title: 'Cambridge 17 Amazon Biochar & Lake Vostok #9', meta: '40 savol • Graphene Membranes & Inference • 60 daq', color: 'border-sky-500/30 hover:border-sky-500' },
                { pkg: 'ielts-listening-pkg-1', badge: 'Listening #1', title: 'Cambridge IELTS Audio Distractor Mock #1', meta: '40 savol • Sections 1–4 Audio + Transcript • 35 daq', color: 'border-emerald-500/30 hover:border-emerald-500' },
                { pkg: 'ielts-listening-pkg-2', badge: 'Listening #2', title: 'Cambridge 19 University Lab Audio Mock #2', meta: '40 savol • Research Tutorials & Lectures • 35 daq', color: 'border-emerald-500/30 hover:border-emerald-500' },
                { pkg: 'ielts-listening-pkg-3', badge: 'Listening #3', title: 'Academic Listening Multi-Change Trap #3', meta: '40 savol • Campus & Bio-Acoustics Audio • 35 daq', color: 'border-emerald-500/30 hover:border-emerald-500' },
                { pkg: 'ielts-listening-pkg-4', badge: 'Listening #4', title: 'Cambridge Band 8.5 Listening Marathon #4', meta: '40 savol • Peatland & Housing Traps • 35 daq', color: 'border-emerald-500/30 hover:border-emerald-500' },
                { pkg: 'ielts-writing-pkg-1', badge: 'Writing #1', title: 'Writing Task 1 & 2 Band 9 Coherence Drill #1', meta: '15 qiyin savol • Hedging & Inversion • 45 daq', color: 'border-purple-500/30 hover:border-purple-500' },
                { pkg: 'ielts-writing-pkg-2', badge: 'Writing #2', title: 'Nominalization & Academic Essay Syntax #2', meta: '15 qiyin savol • Band 9 Structures • 45 daq', color: 'border-purple-500/30 hover:border-purple-500' },
              ].map((item) => (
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
                    <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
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

        {/* Topqir-style 17 IELTS Games Grid */}
        <IeltsGamesHub />

        {/* IELTS 4 Skills Hub */}
        <IeltsHubSection />

        {/* Shadowing Studio */}
        <div id="shadowing" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ShadowingStudio onOpenModal={() => setShadowingOpen(true)} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
