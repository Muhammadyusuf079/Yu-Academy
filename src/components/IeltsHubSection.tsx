'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Headphones,
  BookOpen,
  PenTool,
  Mic,
  Award,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  Volume2,
  FileText,
} from 'lucide-react';
import { sound } from '@/lib/sound';
import { useLanguage } from '@/lib/i18n';

export default function IeltsHubSection() {
  const { tx } = useLanguage();
  const [activeTab, setActiveTab] = useState<'listening' | 'reading' | 'writing' | 'speaking'>('listening');

  const skillsData = {
    listening: {
      title: tx('IELTS Listening (40 Savol)', 'IELTS Listening (40 вопросов)', 'IELTS Listening (40 Questions)'),
      time: tx('30 Daqiqa + 10 Daqiqa Transfer', '30 минут + 10 минут перенос', '30 Minutes + 10 Min Transfer'),
      desc: tx(
        "British Council va IDP xalqaro imtihon formatidagi 4 ta bo'lim: kundalik suhbatlar, akademik dialoglar va ma'ruzalar.",
        '4 секции в формате British Council и IDP: повседневные диалоги, академические дискуссии и научные лекции.',
        '4 official British Council & IDP format sections: everyday dialogues, academic tutorials, and university lectures.'
      ),
      highlights: [
        tx('Section 1: Kundalik hayotiy suhbat (Form & Note Completion)', 'Section 1: Повседневный диалог (Form & Note Completion)', 'Section 1: Everyday dialogue (Form & Note Completion)'),
        tx('Section 2: Umumiy mavzudagi monolog (Multiple Choice, Map Labelling)', 'Section 2: Общий монолог (Multiple Choice, Map Labelling)', 'Section 2: Everyday monologue (Multiple Choice, Map Labelling)'),
        tx('Section 3: Universitet muhitidagi akademik bahs (Matching, Classification)', 'Section 3: Академическая дискуссия (Matching, Classification)', 'Section 3: University discussion (Matching, Classification)'),
        tx("Section 4: Ilmiy ma'ruza (Summary & Sentence Completion)", 'Section 4: Научная лекция (Summary & Sentence Completion)', 'Section 4: Academic lecture (Summary & Sentence Completion)'),
      ],
      examRoute: '/tests?exam=ielts_listening',
      badge: 'Band 9.0 Audio Standard',
      color: 'from-emerald-500 to-teal-600',
      badgeColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    },
    reading: {
      title: tx('IELTS Academic Reading (40 Savol)', 'IELTS Academic Reading (40 вопросов)', 'IELTS Academic Reading (40 Questions)'),
      time: tx('60 Daqiqa', '60 минут', '60 Minutes'),
      desc: tx(
        'Cambridge 17–20 testlaridan saralangan ilmiy maqolalar, True/False/Not Given va Heading Matching savollari.',
        'Научные статьи из сборников Cambridge 17–20, задания True/False/Not Given и Heading Matching.',
        'Selected Cambridge 17–20 scientific passages with True/False/Not Given and Matching Headings drills.'
      ),
      highlights: [
        tx('Passage 1: Tasviriy va faktlarga asoslangan ilmiy matn (13 savol)', 'Passage 1: Описательный научный текст (13 вопросов)', 'Passage 1: Descriptive factual passage (13 questions)'),
        tx('Passage 2: Diskursiv va tahliliy tadqiqot matni (13 savol)', 'Passage 2: Аналитическое исследование (13 вопросов)', 'Passage 2: Discursive analytical passage (13 questions)'),
        tx('Passage 3: Murakkab falsafiy va texnologik maqola (14 savol)', 'Passage 3: Сложная философско-научная статья (14 вопросов)', 'Passage 3: Complex conceptual article (14 questions)'),
        tx("Skimming & Scanning strategiyalari va tezkor kalit so'z topish usullari", 'Стратегии Skimming & Scanning и поиск ключевых слов', 'Skimming & Scanning strategies and rapid keyword locator drills'),
      ],
      examRoute: '/tests?exam=ielts_reading',
      badge: 'Academic Cambridge Standard',
      color: 'from-sky-500 to-blue-600',
      badgeColor: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
    },
    writing: {
      title: 'IELTS Writing Task 1 & Task 2',
      time: tx('60 Daqiqa', '60 минут', '60 Minutes'),
      desc: tx(
        "Grafik va diagrammalar tavsifi (Task 1) hamda 250+ so'zlik akademik insho (Task 2) uchun Band 9 andozalari.",
        'Шаблоны и критерии Band 9 для описания графиков (Task 1) и академического эссе от 250 слов (Task 2).',
        'Band 9 templates and precision drills for Task 1 data interpretation and 250+ word Task 2 academic essays.'
      ),
      highlights: [
        tx("Task 1 (150 so'z): Line graph, Bar chart, Pie chart, Table, Process, Map", 'Task 1 (150 слов): Графики, диаграммы, таблицы, процессы и карты', 'Task 1 (150 words): Line graph, Bar chart, Pie chart, Table, Process, Map'),
        tx("Task 2 (250 so'z): Opinion, Discussion, Problem-Solution, Direct Questions", 'Task 2 (250 слов): Мнение, дискуссия, проблема-решение, прямой вопрос', 'Task 2 (250 words): Opinion, Discussion, Problem-Solution, Direct Questions'),
        tx('4 ta baholash mezoni: Task Response, Coherence, Lexical, Grammar', '4 критерия оценки: Task Response, Coherence, Lexical, Grammar', '4 scoring pillars: Task Response, Coherence, Lexical & Grammar'),
        tx('Band 9.0 andozalari va akademik kirish/xulosa iboralari', 'Шаблоны Band 9.0 и академические клише', 'Band 9.0 model phrases and academic transitions'),
      ],
      examRoute: '/tests?exam=ielts_writing',
      badge: 'Band 9 Sample Templates',
      color: 'from-purple-500 to-indigo-600',
      badgeColor: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30',
    },
    speaking: {
      title: 'IELTS Speaking Shadowing Studio',
      time: tx('11–14 Daqiqa', '11–14 минут', '11–14 Minutes'),
      desc: tx(
        "Native speakerlarning nutq intonatsiyasi, urg'u va ravonligini real vaqtda takrorlash orqali Band 8.5+ darajaga erishing.",
        'Достигните уровня Band 8.5+, повторяя интонацию, ударения и ритм носителей языка в реальном времени.',
        'Reach Band 8.5+ by shadowing native speaker intonation, cadence, and academic phrasing in real time.'
      ),
      highlights: [
        tx('Part 1: Shaxsiy tanishuv va umumiy savollar (4-5 daqiqa)', 'Part 1: Личные вопросы и знакомство (4–5 минут)', 'Part 1: Introduction & everyday topics (4–5 minutes)'),
        tx('Part 2: 1 daqiqa tayyorgarlik va 2 daqiqalik monolog (Cue Card)', 'Part 2: 1 мин подготовки и 2-минутный монолог (Cue Card)', 'Part 2: 1 min prep + 2-minute monologue (Cue Card)'),
        tx('Part 3: Chuqur tahliliy va mavhum savollar muhokamasi (4-5 daqiqa)', 'Part 3: Глубокий анализ и дискуссия (4–5 минут)', 'Part 3: Abstract analytical discussion (4–5 minutes)'),
        tx('Shadowing Studio: UK, US & AU talaffuz modellari', 'Студия Shadowing: модели произношения UK, US и AU', 'Shadowing Studio: UK, US & AU voice models with speed control'),
      ],
      examRoute: '/ielts#shadowing',
      badge: 'Interactive Audio Shadowing',
      color: 'from-amber-500 to-orange-600',
      badgeColor: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    },
  };

  const currentSkill = skillsData[activeTab];

  return (
    <section id="ielts-hub-section" className="w-full py-20 bg-slate-100/60 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-500/30 mb-4">
            <Award className="w-3.5 h-3.5" />
            <span>{tx('2026 British Council & Cambridge Standarti', 'Стандарт British Council и Cambridge 2026', '2026 British Council & Cambridge Standard')}</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            {tx('IELTS 8.5+ Master Ekotizimi', 'Мастер-экосистема IELTS 8.5+', 'IELTS 8.5+ Master Ecosystem')}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-4 leading-relaxed">
            {tx(
              "IELTS ning barcha 4 ta bo'limi: Listening, Reading, Writing va Speaking bo'yicha haqiqiy imtihon simulyatori, rasmiy audio treklari va professional baholash mezonlari.",
              'Все 4 раздела IELTS: Listening, Reading, Writing и Speaking с реалистичным симулятором экзамена, официальными аудио и разбором.',
              'Complete simulator covering all 4 IELTS skills — Listening, Reading, Writing, and Speaking — with native audio and grading criteria.'
            )}
          </p>
        </div>

        {/* 4 Skills Navigation Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-3 p-1.5 bg-white dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm max-w-4xl mx-auto mb-10">
          <button
            onClick={() => { sound.playClick(); setActiveTab('listening'); }}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 sm:py-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'listening'
                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25 scale-[1.02]'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            <Headphones className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Listening</span>
          </button>

          <button
            onClick={() => { sound.playClick(); setActiveTab('reading'); }}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 sm:py-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'reading'
                ? 'bg-sky-500 text-white shadow-md shadow-sky-500/25 scale-[1.02]'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Reading</span>
          </button>

          <button
            onClick={() => { sound.playClick(); setActiveTab('writing'); }}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 sm:py-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'writing'
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/25 scale-[1.02]'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            <PenTool className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Writing</span>
          </button>

          <button
            onClick={() => { sound.playClick(); setActiveTab('speaking'); }}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 py-2.5 px-2 sm:py-3 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'speaking'
                ? 'bg-amber-500 text-slate-950 font-black shadow-md shadow-amber-500/25 scale-[1.02]'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
            }`}
          >
            <Mic className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            <span>Speaking</span>
          </button>
        </div>

        {/* Active Skill Feature Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-xl shadow-slate-200/50 dark:shadow-black/30 max-w-5xl mx-auto transition-all">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-8 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className={`text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full border ${currentSkill.badgeColor}`}>
                  {currentSkill.badge}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  ⏱️ {currentSkill.time}
                </span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                {currentSkill.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 max-w-2xl leading-relaxed">
                {currentSkill.desc}
              </p>
            </div>

            <Link
              href={currentSkill.examRoute}
              onClick={() => sound.playClick()}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 shadow-lg shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all shrink-0"
            >
              <span>{activeTab === 'speaking' ? tx("Shadowing Trenajyoriga O'tish", 'Перейти в тренажёр Shadowing', 'Open Shadowing Lab') : tx('Mock Testni Boshlash', 'Начать Mock тест', 'Start Mock Test')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Highlights List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
            {currentSkill.highlights.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800/80"
              >
                <div className="p-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 leading-snug">
                  {item}
                </span>
              </div>
            ))}
          </div>

          {/* IELTS Band Conversion Quick Table */}
          <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <span className="font-bold text-slate-700 dark:text-slate-300">
              📊 {tx('IELTS 2026 Rasmiy Ball Taxtasi:', 'Таблица баллов IELTS 2026:', 'Official IELTS 2026 Band Conversion:')}
            </span>
            <div className="flex items-center gap-2 sm:gap-4 flex-wrap font-mono">
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold">
                39-40 = Band 9.0
              </span>
              <span className="px-2 py-0.5 rounded bg-sky-500/10 text-sky-600 dark:text-sky-400 font-bold">
                35-38 = Band 8.0-8.5
              </span>
              <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold">
                30-34 = Band 7.0-7.5
              </span>
              <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
                23-29 = Band 6.0-6.5
              </span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
