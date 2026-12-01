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
