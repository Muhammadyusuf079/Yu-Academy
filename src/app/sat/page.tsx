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
import { useLanguage } from '@/lib/i18n';

export default function SatPage() {
  const { tx } = useLanguage();
  const [desmosOpen, setDesmosOpen] = useState(false);
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [dictOpen, setDictOpen] = useState(false);
  const [shadowingOpen, setShadowingOpen] = useState(false);
  const [speakingOpen, setSpeakingOpen] = useState(false);
  const [gamesOpen, setGamesOpen] = useState(false);
  const [trackFilter, setTrackFilter] = useState<'all' | 'math' | 'rw'>('all');

  const curatedSatMocks = [
    {
      pkg: 'sat-math-pkg-1',
      cat: 'math',
      badge: tx('Math #1 • To‘liq Mock', 'Math #1 • Полный Mock', 'Math #1 • Full Mock'),
      title: tx(
        'Digital SAT Math Adaptive Simulation #1',
        'Адаптивная симуляция Digital SAT Math #1',
        'Digital SAT Math Adaptive Simulation #1'
      ),
      meta: tx(
        '44 savol • Diskriminant, Parabolalar & Doiralar • 35 daq',
        '44 вопроса • Дискриминант, параболы и окружности • 35 мин',
        '44 questions • Discriminant, Parabolas & Circles • 35 min'
      ),
      color: 'border-cyan-500/30 hover:border-cyan-500',
    },
    {
      pkg: 'sat-math-pkg-2',
      cat: 'math',
      badge: 'Math #2 • Hard Module 2',
      title: tx(
        'SAT Math Hard Module 2: Nochiziqli & Urinmalar',
        'SAT Math Hard Module 2: Нелинейные системы и касательные',
        'SAT Math Hard Module 2: Non-Linear & Tangents'
      ),
      meta: tx(
        '44 savol • Desmos Regressiya & Grid-In • 35 daq',
        '44 вопроса • Регрессия Desmos и Grid-In • 35 мин',
        '44 questions • Desmos Regression & Grid-In • 35 min'
      ),
      color: 'border-cyan-500/30 hover:border-cyan-500',
    },
    {
      pkg: 'sat-math-pkg-3',
      cat: 'math',
      badge: tx('Math #3 • Eksponenta', 'Math #3 • Экспонента', 'Math #3 • Exponential'),
      title: tx(
        'College Board 2026 Eksponensial o‘sish modellari #3',
        'Экспоненциальные модели роста College Board 2026 #3',
        'College Board 2026 Exponential & Growth Models #3'
      ),
      meta: tx(
        '44 savol • Kasr darajalar va Tizimlar • 35 daq',
        '44 вопроса • Дробные степени и системы • 35 мин',
        '44 questions • Fractional Exponents & Systems • 35 min'
      ),
      color: 'border-sky-500/30 hover:border-sky-500',
    },
    {
      pkg: 'sat-math-pkg-4',
      cat: 'math',
      badge: tx('Math #4 • Geometriya', 'Math #4 • Геометрия', 'Math #4 • Geometry'),
      title: tx(
        'SAT Geometriya, Radian sektorlar & Trigonometriya #4',
        'Геометрия SAT, секторы, радианы и тригонометрия #4',
        'SAT Geometry, Radian Sectors & Trigonometry #4'
      ),
      meta: tx(
        '44 savol • Ichki jismlar & Sin/Cos tuzoqlar • 35 daq',
        '44 вопроса • Вписанные фигуры и ловушки Sin/Cos • 35 мин',
        '44 questions • Inscribed Solids & Sin/Cos Traps • 35 min'
      ),
      color: 'border-cyan-500/30 hover:border-cyan-500',
    },
    {
      pkg: 'sat-math-pkg-5',
      cat: 'math',
      badge: tx('Math #5 • Ko‘phadlar', 'Math #5 • Многочлены', 'Math #5 • Polynomials'),
      title: tx(
        'Ko‘phad qoldig‘i & Ratsional asimptotalar #5',
        'Теорема Безу и рациональные асимптоты #5',
        'Polynomial Remainder & Rational Asymptotes #5'
      ),
      meta: tx(
        '44 savol • Murakkab algebra & Kompleks sonlar • 35 daq',
        '44 вопроса • Сложная алгебра и комплексные формы • 35 мин',
        '44 questions • Extreme Algebra & Complex Forms • 35 min'
      ),
      color: 'border-sky-500/30 hover:border-sky-500',
    },
    {
      pkg: 'sat-math-pkg-6',
      cat: 'math',
      badge: tx('Math #6 • Statistika', 'Math #6 • Статистика', 'Math #6 • Statistics'),
      title: tx(
        'Xatolik chegarasi, Standart og‘ish & Jadvallar #6',
        'Погрешность, стандартное отклонение и таблицы #6',
        'Margin of Error, Standard Deviation & Tables #6'
      ),
      meta: tx(
        '44 savol • Qiyin Ma’lumotlar Tahlili • 35 daq',
        '44 вопроса • Сложный анализ данных • 35 мин',
        '44 questions • Hard Data Analysis • 35 min'
      ),
      color: 'border-cyan-500/30 hover:border-cyan-500',
    },
    {
      pkg: 'sat-rw-pkg-1',
      cat: 'rw',
      badge: 'R&W #1 • Bluebook Official',
      title: tx(
        'SAT Reading & Writing To‘liq Simulyatsiya #1',
        'Полная симуляция SAT Reading & Writing #1',
        'SAT Reading & Writing Full Simulation #1'
      ),
      meta: tx(
        '54 savol • Craft, Structure & Mantiq • 32 daq',
        '54 вопроса • Стилистика, структура и логика • 32 мин',
        '54 questions • Craft, Structure & Logic • 32 min'
      ),
      color: 'border-indigo-500/30 hover:border-indigo-500',
    },
    {
      pkg: 'sat-rw-pkg-2',
      cat: 'rw',
      badge: tx('R&W #2 • Qo‘sh matnlar', 'R&W #2 • Двойные тексты', 'R&W #2 • Dual Passages'),
      title: tx(
        'Information & Ideas: Matnlararo Sintez #2',
        'Information & Ideas: Сравнительный анализ текстов #2',
        'Information & Ideas: Cross-Text Synthesis #2'
      ),
      meta: tx(
        '54 savol • Ilmiy dalillar & Xulosa chiqarish • 32 daq',
        '54 вопроса • Научные аргументы и инференция • 32 мин',
        '54 questions • Scientific Evidence & Inference • 32 min'
      ),
      color: 'border-indigo-500/30 hover:border-indigo-500',
    },
    {
      pkg: 'sat-rw-pkg-3',
      cat: 'rw',
      badge: 'R&W #3 • Hard Module 2',
      title: tx(
        'Standard English Conventions: Tinish belgilari #3',
        'Standard English Conventions: Пунктуация и границы #3',
        'Standard English Conventions: Punctuation Boundaries #3'
      ),
      meta: tx(
        '54 savol • Nuqtali vergul, Tire & Moslashuv • 32 daq',
        '54 вопроса • Точка с запятой, тире и согласование • 32 мин',
        '54 questions • Semicolons, Em-Dashes & Agreement • 32 min'
      ),
      color: 'border-purple-500/30 hover:border-purple-500',
    },
    {
      pkg: 'sat-rw-pkg-4',
      cat: 'rw',
      badge: tx('R&W #4 • Ritorika', 'R&W #4 • Риторика', 'R&W #4 • Rhetoric'),
      title: tx(
        'Expression of Ideas & Bog‘lovchilar #4',
        'Expression of Ideas и логические связки #4',
        'Expression of Ideas & Transitions Masterclass #4'
      ),
      meta: tx(
        '54 savol • Tadqiqot eslatmalari & Mantiqiy oqim • 32 daq',
        '54 вопроса • Заметки к исследованию и связность • 32 мин',
        '54 questions • Research Notes & Logical Flow • 32 min'
      ),
      color: 'border-indigo-500/30 hover:border-indigo-500',
    },
    {
      pkg: 'sat-rw-pkg-5',
      cat: 'rw',
      badge: tx('R&W #5 • Akademik lug‘at', 'R&W #5 • Лексика', 'R&W #5 • Vocabulary'),
      title: tx(
        'Akademik kontekstdagi murakkab so‘zlar #5',
        'Академическая лексика в контексте #5',
        'High-Register Words in Academic Contexts #5'
      ),
      meta: tx(
        '54 savol • Leksik nozikliklar • 32 daq',
        '54 вопроса • Сложные лексические оттенки • 32 мин',
        '54 questions • Hard Lexical Nuances • 32 min'
      ),
      color: 'border-purple-500/30 hover:border-purple-500',
    },
    {
      pkg: 'sat-rw-pkg-6',
      cat: 'rw',
      badge: tx('R&W #6 • Modifikatorlar', 'R&W #6 • Модификаторы', 'R&W #6 • Modifiers'),
      title: tx(
        'Sifatdosh iboralar, Parallellik & Grafiklar #6',
        'Причастные обороты, параллелизм и графики #6',
        'Dangling Participles, Parallelism & Quantitative #6'
      ),
      meta: tx(
        '54 savol • Hard Module 2 mashqlari • 32 daq',
        '54 вопроса • Тренировки Hard Module 2 • 32 мин',
        '54 questions • Hard Module 2 Drills • 32 min'
      ),
      color: 'border-indigo-500/30 hover:border-indigo-500',
    },
  ];

  const filteredMocks = curatedSatMocks.filter(
    (item) => trackFilter === 'all' || item.cat === trackFilter
  );

  const satTracks = [
    {
      title: 'Digital SAT Math (Hard Module 2)',
      badge: tx('44 Qiyin Savol • 800 Ball', '44 сложных вопроса • 800 баллов', '44 Hard Qs • 800 Score'),
      desc: tx(
        'Adaptive Module 1 & Hard Module 2 formatida algebra, geometriya, trigonometriya, Desmos grafik savollari va Grid-In topshiriqlar.',
        'Алгебра, геометрия, тригонометрия, задачи с графиками Desmos и ввод ответа Grid-In в формате Adaptive Module 1 и Hard Module 2.',
        'Adaptive Module 1 & Hard Module 2 drills covering algebra, geometry, trigonometry, Desmos graphs, and Student-Produced Grid-In questions.'
      ),
      href: '/tests?exam=sat_math',
      icon: Calculator,
      gradient: 'from-cyan-500 to-blue-600',
      cta: tx('Math Mockni Boshlash', 'Начать SAT Math Mock', 'Start Math Mock'),
    },
    {
      title: 'SAT Reading & Writing (Bluebook)',
      badge: tx('54 Savol • 800 Ball', '54 вопроса • 800 баллов', '54 Qs • 800 Score'),
      desc: tx(
        'Craft & Structure, Information & Ideas, Standard English Conventions va Rhetorical Synthesis bo‘limlari bo‘yicha to‘liq imtihon.',
        'Полный экзамен по разделам Craft & Structure, Information & Ideas, Standard English Conventions и Rhetorical Synthesis.',
        'Full-length Bluebook simulation across Craft & Structure, Information & Ideas, Standard English Conventions, and Rhetorical Synthesis.'
      ),
      href: '/tests?exam=sat_rw',
      icon: BookOpen,
      gradient: 'from-indigo-500 to-purple-600',
      cta: tx('Reading & Writingni Boshlash', 'Начать Reading & Writing', 'Start Reading & Writing'),
    },
    {
      title: tx('O‘rnatilgan Desmos Kalkulyatori', 'Встроенный калькулятор Desmos', 'Integrated Desmos Calculator'),
      badge: tx('100% Oflayn HTML5', '100% Офлайн HTML5', '100% Offline HTML5'),
      desc: tx(
        'Imtihon paytida tenglamalar sistemasi, parabola uchlari, ildizlar va slider funksiyalarini bir soniyada chizuvchi Desmos studiyasi.',
        'Графическая студия Desmos для мгновенного построения систем уравнений, парабол, корней и ползунков прямо во время экзамена.',
        'Built-in graphing studio to solve linear/nonlinear systems, find parabola vertices, roots, and slider intersections during the exam.'
      ),
      href: '#desmos',
      icon: Target,
      gradient: 'from-sky-500 to-cyan-600',
      cta: tx('Desmosni Ochish', 'Открыть Desmos', 'Open Desmos'),
      onClick: () => setDesmosOpen(true),
    },
    {
      title: tx('Rasmiy SAT Formula Varaqasi', 'Официальный лист формул SAT', 'Official SAT Formula Sheet'),
      badge: 'College Board Reference',
      desc: tx(
        'Doira tenglamasi, maxsus uchburchaklar (30-60-90, 45-45-90), hajm formulalari va diskriminant qoidalari bir joyda.',
        'Уравнение окружности, специальные треугольники (30-60-90, 45-45-90), формулы объемов и правила дискриминанта в одном месте.',
        'Circle equations, special right triangles (30-60-90, 45-45-90), volume formulas, and discriminant shortcuts in one sheet.'
      ),
      href: '#formulas',
      icon: Sigma,
      gradient: 'from-amber-500 to-orange-600',
      cta: tx('Formulalarni Ko‘rish', 'Смотреть формулы', 'View Formulas'),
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
                <span>
                  {tx(
                    'Digital SAT 1600 Alohida Ekotizim (Bluebook 2026)',
                    'Отдельная экосистема Digital SAT 1600 (Bluebook 2026)',
                    'Dedicated Digital SAT 1600 Ecosystem (Bluebook 2026)'
                  )}
                </span>
              </span>
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
                {tx(
                  'Digital SAT Mock Testlar, Hard Module 2 va Desmos Simulyatori',
                  'Пробные тесты Digital SAT, Hard Module 2 и симулятор Desmos',
                  'Digital SAT Mock Tests, Hard Module 2 & Desmos Simulator'
                )}
              </h1>
              <p className="text-sm sm:text-base text-sky-50/90 leading-relaxed">
                {tx(
                  'Avval kerakli bo‘lim va test variantini tanlang — shu sahifada barcha Digital SAT Math, Reading & Writing to‘plamlari, Desmos kalkulyatori va rasmiy formulalar jamlangan. 3 ta yoki undan kam xato qilsangiz +350 XP bonus beriladi!',
                  'Сначала выберите нужный раздел и вариант теста — на этой странице собраны все тесты Digital SAT Math, Reading & Writing, калькулятор Desmos и официальные формулы. За ≤ 3 ошибки начисляется бонус +350 XP!',
                  'Select your section and mock package below — this hub brings together all Digital SAT Math, Reading & Writing exams, the Desmos graphing calculator, and official formulas. Finish with ≤ 3 errors to earn a +350 XP bonus!'
                )}
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/tests?exam=sat_math"
                  onClick={() => sound.playClick()}
                  className="px-6 py-3.5 rounded-full bg-white text-[#0E1E40] font-black text-xs sm:text-sm shadow-xl hover:scale-[1.03] transition-all inline-flex items-center gap-2"
                >
                  <Calculator className="w-4 h-4 text-blue-600" />
                  <span>{tx('SAT Math Mock Boshlash', 'Начать SAT Math Mock', 'Start SAT Math Mock')}</span>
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
                  <span>{tx('Desmos Kalkulyator', 'Калькулятор Desmos', 'Desmos Calculator')}</span>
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
                  {tx(
                    "College Board Bluebook 2026 • 3,300+ SAT Mock To'plami",
                    'College Board Bluebook 2026 • 3,300+ Вариантов SAT Mock',
                    'College Board Bluebook 2026 • 3,300+ SAT Mock Exams'
                  )}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-2">
                  {tx(
                    "Digital SAT Mock Testlar To'plami (Bo'lim va modulni tanlang)",
                    'Коллекция тестов Digital SAT Mock (выберите раздел и модуль)',
                    'Digital SAT Mock Collection (Choose your section & module)'
                  )}
                </h2>
              </div>

              <Link
                href="/tests?catalog=1&exam=sat_math"
                onClick={() => sound.playClick()}
                className="px-5 py-2.5 rounded-full bg-[#0E1E40] dark:bg-cyan-500 text-white dark:text-slate-950 font-black text-xs inline-flex items-center gap-1.5 hover:brightness-110 transition-all shadow-md"
              >
                <span>{tx('Barcha 3,000 ta SAT Testlarni Ochish', 'Открыть все 3,000 тестов SAT', 'Open All 3,000 SAT Tests')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Track Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: tx('Barcha SAT Mocklar (12)', 'Все SAT Mock (12)', 'All SAT Mocks (12)') },
                { id: 'math', label: tx('📐 SAT Math (44 savol)', '📐 SAT Math (44 вопроса)', '📐 SAT Math (44 questions)') },
                { id: 'rw', label: tx('📖 Reading & Writing (54 savol)', '📖 Reading & Writing (54 вопроса)', '📖 Reading & Writing (54 questions)') },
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

        {/* Digital SAT Format & Grandmaster Bonus Info */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="font-black text-slate-900 dark:text-white">
                {tx('Adaptive 2-Module Format', 'Адаптивный формат из 2 модулей', 'Adaptive 2-Module Format')}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {tx(
                  "Reading & Writing (2 modul × 32 daqiqa, 54 savol) hamda Math (2 modul × 35 daqiqa, 44 savol). Har bir savol uchun darhol savol raqamiga sakrash paneli mavjud.",
                  'Reading & Writing (2 модуля × 32 минуты, 54 вопроса) и Math (2 модуля × 35 минут, 44 вопроса). Удобная панель быстрого перехода к любому номеру вопроса.',
                  'Reading & Writing (2 modules × 32 min, 54 questions) and Math (2 modules × 35 min, 44 questions) with instant question-jump navigation.'
                )}
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-black text-slate-900 dark:text-white">
                {tx('+350 XP Grandmaster Bonus', 'Бонус +350 XP Grandmaster', '+350 XP Grandmaster Bonus')}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {tx(
                  "Istalgan qiyin SAT Mock testda 3 ta yoki undan kam xato qilsangiz, yakunda avtomatik tarzda +350 XP va rasmiy Sertifikat olish huquqi ochiladi.",
                  'Если вы допустите 3 или меньше ошибок в сложном тесте SAT Mock, в конце автоматически откроются бонус +350 XP и официальный сертификат.',
                  'Finish any hard SAT Mock exam with 3 or fewer mistakes to automatically unlock +350 XP and your official Certificate of Achievement.'
                )}
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <h3 className="font-black text-slate-900 dark:text-white">
                {tx('Qadamma-qadam Desmos Yechim', 'Пошаговый разбор с Desmos', 'Step-by-Step Desmos Solutions')}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {tx(
                  "Test tugagach har bir savol ostida algebradan tashqari “Desmos Shortcut” — grafik kalkulyator yordamida 10 soniyada yechish yo‘riqnomasi ochiladi.",
                  'После завершения теста под каждым вопросом открывается пошаговое алгебраическое решение и «Desmos Shortcut» для решения за 10 секунд.',
                  'After submission, every problem reveals both algebraic proof and a 10-second Desmos graphing calculator shortcut.'
                )}
              </p>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
