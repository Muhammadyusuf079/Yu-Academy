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
  Gamepad2,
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
import { useLanguage } from '@/lib/i18n';

export default function IeltsPage() {
  const { tx } = useLanguage();
  const [shadowingOpen, setShadowingOpen] = useState(false);
  const [speakingOpen, setSpeakingOpen] = useState(false);
  const [dictOpen, setDictOpen] = useState(false);
  const [gamesOpen, setGamesOpen] = useState(false);

  const ieltsTracks = [
    {
      title: 'IELTS Listening Simulation (Hard)',
      badge: 'Band 8.5–9.0 Audio',
      desc: tx(
        '4 ta bo‘lim, murakkab distraktor tuzoqlar va ko‘p bosqichli javob o‘zgarishlari bilan haqiqiy Cambridge audio imtihoni.',
        'Настоящий аудио-экзамен Cambridge из 4 секций со сложными дистракторами и многоэтапной сменой ответов.',
        'Authentic 4-section Cambridge listening test packed with distractor traps and multi-step answer corrections.'
      ),
      href: '/tests?exam=ielts_listening',
      icon: Headphones,
      gradient: 'from-emerald-500 to-teal-600',
      cta: tx('Listening Testni Boshlash', 'Начать Listening тест', 'Start Listening Test'),
    },
    {
      title: 'IELTS Academic Reading (Cambridge 19–20)',
      badge: tx('1,200+ Reading Savol', '1,200+ Вопросов Reading', '1,200+ Reading Qs'),
      desc: tx(
        'True/False/Not Given, Matching Headings va chuqur akademik inferensiya matnlari. Testdan so‘ng har bir savol yechimi bilan.',
        'True/False/Not Given, Matching Headings и сложные академические тексты с подробным разбором каждого ответа.',
        'True/False/Not Given, Matching Headings, and deep academic inference passages with step-by-step explanations.'
      ),
      href: '/tests?exam=ielts_reading',
      icon: BookOpen,
      gradient: 'from-sky-500 to-blue-600',
      cta: tx('Reading Testni Boshlash', 'Начать Reading тест', 'Start Reading Test'),
    },
    {
      title: 'IELTS Writing Task 1 & 2 (Band 9)',
      badge: 'Coherence & Lexical',
      desc: tx(
        'Akademik grafik tahlili, Hedging usullari, C2 parafraz va Band 9 insho tuzilishi bo‘yicha murakkab test topshiriqlari.',
        'Сложные задания по анализу графиков Task 1, техникам Hedging, C2-перифразу и структуре эссе Band 9.',
        'Challenging drills covering Task 1 data trends, hedging strategies, C2 paraphrasing, and Band 9 essay syntax.'
      ),
      href: '/tests?exam=ielts_writing',
      icon: PenTool,
      gradient: 'from-purple-500 to-indigo-600',
      cta: tx('Writing Testni Boshlash', 'Начать Writing тест', 'Start Writing Test'),
    },
    {
      title: 'AI Voice Speaking & Shadowing',
      badge: tx('Jonli Mikrofon', 'Живой микрофон', 'Live Microphone'),
      desc: tx(
        'Cambridge Examiner AI bilan jonli suhbat va 1,060+ rasmiy gaplar ustida UK/US/AU talaffuz mashqlari.',
        'Живой разговор с ИИ-экзаменатором Cambridge и тренировка произношения UK/US/AU по 1,060+ академическим фразам.',
        'Live speaking sessions with Cambridge Examiner AI plus UK/US/AU pronunciation drills across 1,060+ official sentences.'
      ),
      href: '#shadowing',
      icon: Mic,
      gradient: 'from-amber-500 to-orange-600',
      cta: tx('AI Speakingni Ochish', 'Открыть AI Speaking', 'Open AI Speaking'),
      onClick: () => setSpeakingOpen(true),
    },
  ];

  const curatedMocks = [
    { pkg: 'ielts-reading-pkg-1', badge: 'Reading #1', title: 'Cambridge 20 Hard Reading Simulation #1', meta: tx('40 savol • Paleoclimatology & TFNG • 60 daq', '40 вопросов • Палеоклимат & TFNG • 60 мин', '40 Qs • Paleoclimatology & TFNG • 60 min'), color: 'border-sky-500/30 hover:border-sky-500' },
    { pkg: 'ielts-reading-pkg-2', badge: 'Reading #2', title: 'Cambridge 19 Academic Reading #2', meta: tx('40 savol • Neuroplasticity & Roman Concrete • 60 daq', '40 вопросов • Нейропластичность и бетон • 60 мин', '40 Qs • Neuroplasticity & Roman Concrete • 60 min'), color: 'border-sky-500/30 hover:border-sky-500' },
    { pkg: 'ielts-reading-pkg-3', badge: 'Reading #3', title: 'Cambridge 18 Deep Reading Passage #3', meta: tx('40 savol • Hydrothermal Vents & Sonar • 60 daq', '40 вопросов • Глубоководье и сонар • 60 мин', '40 Qs • Hydrothermal Vents & Sonar • 60 min'), color: 'border-sky-500/30 hover:border-sky-500' },
    { pkg: 'ielts-reading-pkg-4', badge: 'Reading #4', title: 'Band 9.0 Extreme Inference Reading #4', meta: tx('40 savol • Blue Carbon & Solid-State Batteries • 60 daq', '40 вопросов • Синий углерод и батареи • 60 мин', '40 Qs • Blue Carbon & Solid-State Batteries • 60 min'), color: 'border-sky-500/30 hover:border-sky-500' },
    { pkg: 'ielts-reading-pkg-5', badge: 'Reading #5', title: 'Cambridge 20 Mixed Extreme Mock #5', meta: tx('40 savol • Epigenetics & Quechua Grammar • 60 daq', '40 вопросов • Эпигенетика и лингвистика • 60 мин', '40 Qs • Epigenetics & Quechua Grammar • 60 min'), color: 'border-amber-500/30 hover:border-amber-500' },
    { pkg: 'ielts-reading-pkg-6', badge: 'Reading #6', title: 'Cambridge 20 Bioluminescence & Silk Road #6', meta: tx('40 savol • Deep-Pelagic Squid & TFNG • 60 daq', '40 вопросов • Биолюминесценция и Шёлковый путь • 60 мин', '40 Qs • Deep-Pelagic Squid & TFNG • 60 min'), color: 'border-sky-500/30 hover:border-sky-500' },
    { pkg: 'ielts-reading-pkg-7', badge: 'Reading #7', title: 'Cambridge 19 Permafrost & Wind Turbines #7', meta: tx('40 savol • Headings & Summary Completion • 60 daq', '40 вопросов • Заголовки и резюме • 60 мин', '40 Qs • Headings & Summary Completion • 60 min'), color: 'border-sky-500/30 hover:border-sky-500' },
    { pkg: 'ielts-reading-pkg-8', badge: 'Reading #8', title: 'Cambridge 18 Cuneiform & Desert Badgirs #8', meta: tx('40 savol • Ancient Architecture & Chronobiology • 60 daq', '40 вопросов • Древняя архитектура • 60 мин', '40 Qs • Ancient Architecture & Chronobiology • 60 min'), color: 'border-sky-500/30 hover:border-sky-500' },
    { pkg: 'ielts-reading-pkg-9', badge: 'Reading #9', title: 'Cambridge 17 Amazon Biochar & Lake Vostok #9', meta: tx('40 savol • Graphene Membranes & Inference • 60 daq', '40 вопросов • Графеновые мембраны и Антарктида • 60 мин', '40 Qs • Graphene Membranes & Inference • 60 min'), color: 'border-sky-500/30 hover:border-sky-500' },
    { pkg: 'ielts-listening-pkg-1', badge: 'Listening #1', title: 'Cambridge IELTS Audio Distractor Mock #1', meta: tx('40 savol • Sections 1–4 Audio + Transcript • 35 daq', '40 вопросов • Секции 1–4 Аудио + Текст • 35 мин', '40 Qs • Sections 1–4 Audio + Transcript • 35 min'), color: 'border-emerald-500/30 hover:border-emerald-500' },
    { pkg: 'ielts-listening-pkg-2', badge: 'Listening #2', title: 'Cambridge 19 University Lab Audio Mock #2', meta: tx('40 savol • Research Tutorials & Lectures • 35 daq', '40 вопросов • Семинары и лекции • 35 мин', '40 Qs • Research Tutorials & Lectures • 35 min'), color: 'border-emerald-500/30 hover:border-emerald-500' },
    { pkg: 'ielts-listening-pkg-3', badge: 'Listening #3', title: 'Academic Listening Multi-Change Trap #3', meta: tx('40 savol • Campus & Bio-Acoustics Audio • 35 daq', '40 вопросов • Кампус и биоакустика • 35 мин', '40 Qs • Campus & Bio-Acoustics Audio • 35 min'), color: 'border-emerald-500/30 hover:border-emerald-500' },
    { pkg: 'ielts-listening-pkg-4', badge: 'Listening #4', title: 'Cambridge Band 8.5 Listening Marathon #4', meta: tx('40 savol • Peatland & Housing Traps • 35 daq', '40 вопросов • Торфяники и жилищные ловушки • 35 мин', '40 Qs • Peatland & Housing Traps • 35 min'), color: 'border-emerald-500/30 hover:border-emerald-500' },
    { pkg: 'ielts-writing-pkg-1', badge: 'Writing #1', title: 'Writing Task 1 & 2 Band 9 Coherence Drill #1', meta: tx('15 qiyin savol • Hedging & Inversion • 45 daq', '15 сложных заданий • Hedging & инверсия • 45 мин', '15 hard drills • Hedging & Inversion • 45 min'), color: 'border-purple-500/30 hover:border-purple-500' },
    { pkg: 'ielts-writing-pkg-2', badge: 'Writing #2', title: 'Nominalization & Academic Essay Syntax #2', meta: tx('15 qiyin savol • Band 9 Structures • 45 daq', '15 сложных заданий • Структуры Band 9 • 45 мин', '15 hard drills • Band 9 Structures • 45 min'), color: 'border-purple-500/30 hover:border-purple-500' },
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
                <span>
                  {tx(
                    'IELTS 8.5–9.0 Alohida Ekotizim (SAT dan alohida)',
                    'Отдельная экосистема IELTS 8.5–9.0 (отдельно от SAT)',
                    'Dedicated IELTS 8.5–9.0 Ecosystem (Separated from SAT)'
                  )}
                </span>
              </span>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                {tx(
                  'Cambridge IELTS Tayyorgarlik, Qiyin Testlar va 17 ta Akademik Lab',
                  'Подготовка к Cambridge IELTS, сложные тесты и 17 академ-модулей',
                  'Cambridge IELTS Prep, Extreme Mocks & 17 Academic Labs'
                )}
              </h1>
              <p className="text-sm sm:text-base text-emerald-50/90 leading-relaxed">
                {tx(
                  "Bu yerda faqat IELTS imtihoniga oid Listening, Academic Reading, Writing va Speaking testlari, 17 ta C1–C2 darajadagi akademik trenajyorlar hamda Shadowing studiyasi jamlangan.",
                  'Здесь собраны исключительно тесты IELTS: Listening, Academic Reading, Writing и Speaking, 17 академических тренажёров уровня C1–C2 и студия Shadowing.',
                  'Focused purely on IELTS: Listening, Academic Reading, Writing, and Speaking exams, 17 C1–C2 academic skill labs, and the Shadowing Studio.'
                )}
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
                  <span>{tx('17 ta IELTS Akademik Lab', '17 Модулей IELTS', '17 IELTS Skill Labs')}</span>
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

        {/* Expanded Cambridge IELTS Mock Suite */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/25">
                  {tx(
                    'Cambridge 14–20 • 1,600+ Unikal IELTS Savol (1,200+ Reading)',
                    'Cambridge 14–20 • 1,600+ Уникальных вопросов IELTS (1,200+ Reading)',
                    'Cambridge 14–20 • 1,600+ Unique IELTS Questions (1,200+ Reading)'
                  )}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-2">
                  {tx(
                    "Tezkor IELTS Mock Testlar To'plami (Har biri alohida matn va savollar bilan)",
                    'Коллекция тестов IELTS Mock (каждый со своими текстами и вопросами)',
                    'Instant IELTS Mock Suite (Each with distinct passages & questions)'
                  )}
                </h2>
              </div>

              <Link
                href="/tests?catalog=1&exam=ielts_reading"
                onClick={() => sound.playClick()}
                className="px-5 py-2.5 rounded-full bg-[#0E1E40] dark:bg-emerald-500 text-white dark:text-slate-950 font-black text-xs inline-flex items-center gap-1.5 hover:brightness-110 transition-all shadow-md"
              >
                <span>{tx('Barcha 2,200+ IELTS Testlarni Ochish', 'Открыть все 2,200+ тестов IELTS', 'Open All 2,200+ IELTS Tests')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {curatedMocks.map((item) => (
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
                      {tx('Testni Ochish →', 'Открыть тест →', 'Launch Test →')}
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
