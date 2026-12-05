'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Sparkles,
  ArrowRight,
  BookOpen,
  Calculator,
  Headphones,
  Award,
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  Users,
  Target,
  Zap,
  Flame,
  Globe,
  PenTool,
  BrainCircuit,
  Gamepad2,
  ShieldAlert,
  GraduationCap,
  School,
  Building,
  BookA,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import { YuBookEmblem } from '@/components/YuLogo';
import Footer from '@/components/Footer';
import DailyChallenge from '@/components/DailyChallenge';
import GrantCalculator from '@/components/GrantCalculator';
import ShadowingStudio from '@/components/ShadowingStudio';
import ShadowingModal from '@/components/ShadowingModal';
import PricingSection from '@/components/PricingSection';
import DictionaryModal from '@/components/DictionaryModal';
import DesmosModal from '@/components/DesmosModal';
import FormulaSheetModal from '@/components/FormulaSheetModal';
import IeltsHubSection from '@/components/IeltsHubSection';
import AiSpeakingPartnerModal from '@/components/AiSpeakingPartnerModal';
import IeltsGameModal from '@/components/IeltsGameModal';
import IeltsGamesHub from '@/components/IeltsGamesHub';
import CertificateModal from '@/components/CertificateModal';
import AdminModal from '@/components/AdminModal';
import { sound } from '@/lib/sound';
import { useLanguage } from '@/lib/i18n';

export default function HomePage() {
  const [dictOpen, setDictOpen] = useState(false);
  const [shadowingModalOpen, setShadowingModalOpen] = useState(false);
  const [desmosOpen, setDesmosOpen] = useState(false);
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [speakingAiOpen, setSpeakingAiOpen] = useState(false);
  const [ieltsGamesOpen, setIeltsGamesOpen] = useState(false);
  const [certModalOpen, setCertModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const { t, tx } = useLanguage();

  // Scroll Reveal Observer Effect (Staggered Entrance Animation)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    const revealElements = document.querySelectorAll('.scroll-reveal');
    revealElements.forEach((el) => observer.observe(el));

    return () => {
      revealElements.forEach((el) => observer.unobserve(el));
    };
  }, []);

  const faqs = [
    {
      q: tx(
        "YU Academy platformasi College Board 2026 Bluebook imtihoniga qanchalik mos keladi?",
        'Насколько платформа YU Academy соответствует экзамену College Board Bluebook 2026?',
        'How closely does YU Academy match the official College Board 2026 Bluebook exam?'
      ),
      a: tx(
        "Platformamiz 100% rasmiy 2026-yilgi Digital SAT Bluebook standartlariga moslashtirilgan: Math (44 ta savol = Module 1: 22 + Module 2 Adaptive: 22) va Reading/Writing (54 ta savol = Module 1: 27 + Module 2: 27). Shuningdek, College Board ruxsat bergan to'liq Desmos grafik kalkulyatori va formulalar varaqasi o'rnatilgan.",
        'Платформа на 100% соответствует официальному формату Digital SAT Bluebook 2026: Math (44 вопроса = Module 1: 22 + Adaptive Module 2: 22) и Reading/Writing (54 вопроса = Module 1: 27 + Module 2: 27). Встроены полноценный графический калькулятор Desmos и лист формул College Board.',
        'The platform follows official 2026 Digital SAT Bluebook specifications: Math (44 questions across Module 1 & Adaptive Module 2) and Reading & Writing (54 questions), complete with integrated Desmos graphing calculator and formula reference sheet.'
      ),
    },
    {
      q: tx(
        "Shadowing studiyasida inglizcha talaffuzni qanday mashq qilish mumkin?",
        'Как тренировать английское произношение в студии Shadowing?',
        'How can I practice English pronunciation in the Shadowing Studio?'
      ),
      a: tx(
        "Shadowing Studio bo'limida siz 200 dan ortiq akademik IELTS & SAT gaplarini tanlashingiz, qiz bola yoki o'g'il bola ovozida (US/UK/AU) tinglab, mikrofonda talaffuzingizni tekshirishingiz va har bir so'zning to'g'ri audio talaffuzini eshitishingiz mumkin.",
        'В студии Shadowing вы можете выбрать более 200 академических фраз IELTS и SAT, прослушать мужской или женский голос (US/UK/AU), проверить своё произношение через микрофон и прослушать каждое слово отдельно.',
        'Inside the Shadowing Studio, select from 200+ academic IELTS & SAT sentences, listen to male or female US/UK/AU neural voices, record with your microphone, and hear individual word pronunciations.'
      ),
    },
    {
      q: tx(
        "AI Voice Speaking trenajyori odam bilan qanday gaplashadi?",
        'Как работает тренажёр AI Voice Speaking Partner?',
        'How does the AI Voice Speaking Partner work?'
      ),
      a: tx(
        "Brauzeringizdagi mikrofon orqali AI imtihon oluvchi (Cambridge Examiner) sizga real vaqtda Part 1, 2, 3 savollarini beradi, siz javob berganingizda talaffuz, ravonlik va leksik boyligingizni tahlil qilib, Band 9 ideal namunasini ko'rsatadi.",
        'Через микрофон браузера ИИ-экзаменатор Cambridge в реальном времени задаёт вопросы Part 1, 2, 3, анализирует вашу речь и словарный запас и показывает эталонный ответ на Band 9.',
        'Using your browser microphone, the Cambridge Examiner AI conducts live Part 1, 2, and 3 speaking interviews, analyzes fluency and vocabulary, and provides Band 9 model responses.'
      ),
    },
    {
      q: tx(
        "Ustozlar va o'quvchilar uchun qanday imkoniyatlar mavjud?",
        'Какие возможности есть для преподавателей и учеников?',
        'What features are available for teachers and students?'
      ),
      a: tx(
        "O'quvchilar 6,200+ alohida test topshirib sertifikat va grant strategiyasini olishlari, ustozlar esa o'z hisoblariga kirib, 'Ustoz Test Studiyasi' orqali yangi SAT, IELTS, CEFR va TOEFL testlarini qo'shishlari mumkin.",
        'Ученики могут решать 6,200+ отдельных тестов, получать сертификаты и расчёт грантов, а преподаватели — добавлять собственные тесты через «Студию тестов учителя».',
        'Students can solve 6,200+ separated mock tests, earn verified certificates, and plan scholarships, while instructors can author custom SAT & IELTS exams via Teacher Studio.'
      ),
    },
    {
      q: tx(
        "O'rnatilgan Desmos kalkulyatori internet sekin bo'lsa ham ishlaydimi?",
        'Работает ли встроенный калькулятор Desmos при медленном интернете?',
        'Does the built-in Desmos calculator work even on a slow connection?'
      ),
      a: tx(
        "Ha! Platformamizda 100% sayt ichida ishlaydigan HTML5 Canvas grafik dvigateli o'rnatilgan bo'lib, u parabolalar, chiziqli tizimlar va ildizlarni hatto oflayn yoki cheklovli internetda ham uzluksiz chizib beradi.",
        'Да! В платформу встроен локальный графический движок на HTML5 Canvas, который строит параболы, системы уравнений и корни даже при слабом или отсутствующем интернете.',
        'Yes! Our local HTML5 Canvas graphing engine plots parabolas, linear systems, and roots smoothly inside the site even on unstable connections.'
      ),
    },
    {
      q: tx(
        "Sertifikatdagi imzolar va rasmiy verifikatsiya qanday ishlaydi?",
        'Как работают подписи и официальная проверка сертификата?',
        'How do certificate signatures and verification work?'
      ),
      a: tx(
        "Har bir test yakunida unikal seriya raqamli rasmiy 'Certificate of Achievement' beriladi. Diplom klassik fil suyagi yoki Royal Qora Oltin ko'rinishida PNG va PDF tarzida saqlanadi hamda reestrdan tekshiriladi.",
        'После каждого теста выдаётся официальный сертификат с уникальным серийным номером. Диплом можно скачать в PNG или сохранить в PDF и проверить в официальном реестре.',
        'Every completed exam awards an official Certificate of Achievement with a unique serial ID that can be downloaded as PNG, saved as PDF, and verified in our registry.'
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col relative overflow-x-clip transition-colors duration-200">
      
      {/* Modals */}
      <ShadowingModal isOpen={shadowingModalOpen} onClose={() => setShadowingModalOpen(false)} />
      <DictionaryModal isOpen={dictOpen} onClose={() => setDictOpen(false)} />
      <DesmosModal isOpen={desmosOpen} onClose={() => setDesmosOpen(false)} />
      <FormulaSheetModal isOpen={formulaOpen} onClose={() => setFormulaOpen(false)} />
      <AiSpeakingPartnerModal isOpen={speakingAiOpen} onClose={() => setSpeakingAiOpen(false)} />
      <IeltsGameModal isOpen={ieltsGamesOpen} onClose={() => setIeltsGamesOpen(false)} />
      <AdminModal isOpen={adminModalOpen} onClose={() => setAdminModalOpen(false)} />
      <CertificateModal
        isOpen={certModalOpen}
        onClose={() => setCertModalOpen(false)}
        examTitle="Digital SAT & Cambridge IELTS Assessment"
        scoreDisplay="1520 / 8.5"
        percentile="99th Percentile (Top 1%)"
      />

      {/* Navbar */}
      <Navbar
        onOpenDictionary={() => setDictOpen(true)}
        onOpenShadowing={() => setShadowingModalOpen(true)}
        onOpenDesmos={() => setDesmosOpen(true)}
        onOpenFormula={() => setFormulaOpen(true)}
        onOpenSpeakingAi={() => setSpeakingAiOpen(true)}
        onOpenIeltsGames={() => setIeltsGamesOpen(true)}
        onOpenAdmin={() => setAdminModalOpen(true)}
        onOpenPricing={() => document.getElementById('yu-pricing-section')?.scrollIntoView({ behavior: 'smooth' })}
      />

      <main className="flex-1 flex flex-col items-center w-full px-3 sm:px-6">
        
        {/* ================= 1. YU ACADEMY VIBRANT HERO BANNER (MATCHING USER SCREENSHOT) ================= */}
        <div className="w-full max-w-7xl mx-auto pt-4 sm:pt-6">
          <section className="topqir-hero-banner scroll-reveal stagger-1">
            
            {/* Ambient Glowing 3D Crystal Orbs */}
            <div className="hero-ambient-orb-1" />
            <div className="hero-ambient-orb-2" />
            <div className="hero-ambient-orb-3" />

            {/* Top Pill Badge with Official YU Academy Crest */}
            <div className="topqir-hero-badge">
              <span className="w-6 h-6 rounded-lg overflow-hidden bg-white inline-flex items-center justify-center shadow-sm">
                <YuBookEmblem className="w-full h-full" />
              </span>
              <span>{t('hero_badge', 'YU ACADEMY — 2026 DIGITAL SAT & IELTS #1 EKOTIZIMI')}</span>
            </div>

            {/* Bold Headline with translucent frosted pill word */}
            <h1 className="topqir-hero-title">
              {t('hero_title_prefix', '1550+ SAT va 8.5+ IELTS Natijasi —')}{' '}
              <span className="frosted-pill-word">{t('hero_title_highlight', 'Ilmiy va Adaptiv')}</span>{' '}
              {t('hero_title_suffix', 'Yondashuv')}
            </h1>

            {/* Elegant Subtitle */}
            <p className="topqir-hero-subtitle">
              {t(
                'hero_subtitle',
                "Rasmiy College Board Bluebook va Cambridge standartlari, o'rnatilgan Desmos grafik kalkulyatori, 6,200+ alohida testlar bazasi, 1,060+ Shadowing studiyasi va 50,500+ so'zlik lug'at."
              )}
            </p>

            {/* Call-to-action & Live Student Counter row (SAT & IELTS Separated) */}
            <div className="topqir-cta-social-row">
              <Link
                href="/sat"
                onClick={() => sound.playClick()}
                className="btn-topqir-white-pill"
              >
                <span>{t('hero_mock_btn', '🎯 SAT Mock Testlar →')}</span>
              </Link>

              <Link
                href="/ielts"
                onClick={() => sound.playClick()}
                className="px-6 py-3.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-xl shadow-emerald-500/30 transition-all hover:-translate-y-0.5 inline-flex items-center gap-2"
              >
                <span>{t('hero_ielts_btn', '🎓 IELTS Tayyorgarlik →')}</span>
              </Link>

              {/* Prominent Unmissable Shadowing Studio Hero CTA Button */}
              <button
                type="button"
                className="btn-topqir-shadowing-hero"
                onClick={() => {
                  sound.playClick();
                  setShadowingModalOpen(true);
                }}
                title="IELTS Speaking & Nutq Ovozli Trenajyorini Ochish (Alohida Oyna)"
              >
                <span>{t('hero_shadowing_btn', '🎙️ Shadowing Studio (1,060+ Rasmiy Gap)')}</span>
                <span className="bg-white/25 px-2 py-0.5 rounded-full text-[11px] font-black">2026</span>
              </button>

              {/* Static Student Counter Pill (Non-interactive) */}
              <div className="topqir-students-counter-pill select-none pointer-events-none">
                <div className="avatar-stack-circles">
                  <span className="av-circle av-1">Z</span>
                  <span className="av-circle av-2">E</span>
                  <span className="av-circle av-3">Y</span>
                  <span className="av-circle av-4">U</span>
                </div>
                <span className="counter-text">
                  <strong>1,450+</strong> {t('active_students', "faol o'quvchilar")}
                </span>
                <span className="pulse-live-dot" />
              </div>
            </div>

            {/* Embedded Bottom 3-Column Stats Row */}
            <div className="topqir-hero-stats-row">
              <div className="hero-stat-col">
                <strong>50,500+</strong>
                <span>{t('stat_tests', "Alohida sertifikat lug'ati & modullar")}</span>
              </div>
              <div className="hero-stat-col">
                <strong>6,200+</strong>
                <span>{t('stat_bank', 'Alohida Testlar Bazasi (SAT, IELTS, CEFR, TOEFL)')}</span>
              </div>
              <div className="hero-stat-col">
                <strong>+350 XP</strong>
                <span>{tx('≤ 3 ta xato bilan test tugatsangiz', 'За ≤ 3 ошибки в тесте', 'For finishing a test with ≤ 3 errors')}</span>
              </div>
            </div>

          </section>
        </div>

        {/* ================= 1B. MODERN QUICK-ACTION ADVANTAGES BAR ================= */}
        <section className="w-full max-w-7xl mx-auto mt-5 mb-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { title: 'SAT Math Hard', sub: 'Module 2 Extreme', emoji: '📐', href: '/tests?exam=sat_math', accent: 'hover:border-cyan-500' },
              { title: 'SAT RW Hard', sub: 'Craft & Logic', emoji: '📖', href: '/tests?exam=sat_rw', accent: 'hover:border-indigo-500' },
              { title: 'IELTS Reading', sub: 'Cambridge 17–20', emoji: '🎓', href: '/tests?exam=ielts_reading', accent: 'hover:border-emerald-500' },
              { title: 'IELTS Listening', sub: tx('Audio Tuzoqlar', 'Аудио-ловушки', 'Audio Traps'), emoji: '🎧', href: '/tests?exam=ielts_listening', accent: 'hover:border-teal-500' },
              { title: 'Desmos Studio', sub: tx('Retina Kalkulyator', 'График-калькулятор', 'Graphing Engine'), emoji: '🧮', onClick: () => setDesmosOpen(true), accent: 'hover:border-sky-500' },
              { title: tx('20 IELTS Lab', '20 Модулей IELTS', '20 IELTS Labs'), sub: 'C1–C2 Academic', emoji: '🧪', href: '/ielts#ielts-games-hub', accent: 'hover:border-rose-500' },
            ].map((item) =>
              item.href ? (
                <Link
                  key={item.title}
                  href={item.href}
                  onClick={() => sound.playClick()}
                  className={`p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 ${item.accent} shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3`}
                >
                  <span className="text-2xl shrink-0">{item.emoji}</span>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-slate-900 dark:text-white truncate">{item.title}</div>
                    <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">{item.sub}</div>
                  </div>
                </Link>
              ) : (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => { sound.playClick(); item.onClick?.(); }}
                  className={`p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 ${item.accent} shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex items-center gap-3 text-left cursor-pointer`}
                >
                  <span className="text-2xl shrink-0">{item.emoji}</span>
                  <div className="min-w-0">
                    <div className="text-xs font-black text-slate-900 dark:text-white truncate">{item.title}</div>
                    <div className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">{item.sub}</div>
                  </div>
                </button>
              )
            )}
          </div>
        </section>

        {/* ================= 2. 4 DEDICATED EXAM BENCHMARKS ================= */}
        <section className="w-full max-w-7xl mx-auto mt-4 mb-2 scroll-reveal stagger-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {[
              {
                badge: '400 – 1600 Ball',
                title: 'Digital SAT 2026',
                desc: tx(
                  '44 Math & 54 R&W adaptiv modullar, Desmos va formula varaqasi',
                  '44 Math и 54 R&W адаптивные модули, Desmos и формулы',
                  '44 Math & 54 R&W adaptive modules, Desmos & formula sheet'
                ),
                href: '/tests?exam=sat_math',
                pill: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/25',
                border: 'hover:border-cyan-500/60',
              },
              {
                badge: 'Band 4.5 – 9.0',
                title: 'Cambridge IELTS 19–20',
                desc: tx(
                  'Listening, Academic Reading, Writing va AI Speaking baholash',
                  'Listening, Academic Reading, Writing и оценка AI Speaking',
                  'Listening, Academic Reading, Writing & AI Speaking scoring'
                ),
                href: '/tests?exam=ielts_reading',
                pill: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
                border: 'hover:border-emerald-500/60',
              },
              {
                badge: 'B1 – C2 • 75 Ball',
                title: 'CEFR Milliy Sertifikat',
                desc: tx(
                  'Alohida CEFR Reading, Use of English va grammatik mashqlar bazasi',
                  'Отдельная база CEFR Reading, Use of English и грамматики',
                  'Dedicated CEFR Reading, Use of English & grammar bank'
                ),
                href: '/tests?exam=cefr',
                pill: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/25',
                border: 'hover:border-indigo-500/60',
              },
              {
                badge: '0 – 120 Ball',
                title: 'TOEFL iBT Academic',
                desc: tx(
                  'Universitet kirish matnlari, ilmiy lug‘at va struktura testlari',
                  'Академические тексты, научная лексика и тесты структуры',
                  'Academic reading passages, university vocab & structure drills'
                ),
                href: '/tests?exam=toefl',
                pill: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25',
                border: 'hover:border-amber-500/60',
              },
            ].map((track) => (
              <Link
                key={track.title}
                href={track.href}
                onClick={() => sound.playClick()}
                className={`group rounded-2xl p-4 sm:p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 ${track.border} shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3`}
              >
                <div>
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black border mb-2.5 ${track.pill}`}>
                    {track.badge}
                  </span>
                  <h4 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center justify-between gap-2">
                    <span>{track.title}</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {track.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ================= 2B. SEPARATED TRACK SELECTOR (SAT vs IELTS) ================= */}
        <section className="w-full max-w-7xl mx-auto mt-6 mb-4 scroll-reveal stagger-2">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Digital SAT 2026 Track Card */}
            <div className="relative rounded-[28px] p-6 sm:p-8 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white border border-cyan-500/30 shadow-xl overflow-hidden flex flex-col justify-between">
              <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none" />
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 text-xs font-black uppercase tracking-wider">
                    {tx("🎯 Yo'nalish 1 • Digital SAT 2026", '🎯 Направление 1 • Digital SAT 2026', '🎯 Track 1 • Digital SAT 2026')}
                  </span>
                  <span className="font-mono text-xs font-bold text-cyan-400">{tx('400 – 1600 Ball', '400 – 1600 баллов', '400 – 1600 Score')}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-2">
                  {tx('Digital SAT Bluebook Ekotizimi', 'Экосистема Digital SAT Bluebook', 'Digital SAT Bluebook Ecosystem')}
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
                  {tx(
                    "Faqat SAT uchun ajratilgan: Hard Module 2 Matematika, Reading & Writing, o'rnatilgan Retina Desmos kalkulyatori, College Board formulalari va har bir savolning batafsil yechimi.",
                    'Специально для SAT: математика Hard Module 2, Reading & Writing, встроенный калькулятор Desmos, формулы College Board и подробный разбор каждого вопроса.',
                    'Built exclusively for SAT: Hard Module 2 Math, Reading & Writing, integrated Retina Desmos calculator, College Board formula sheet, and step-by-step solutions.'
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/sat"
                  onClick={() => sound.playClick()}
                  className="px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 transition-all"
                >
                  <span>{tx("SAT Hubga O'tish", 'Перейти в SAT Хаб', 'Open SAT Hub')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/tests?exam=sat_rw"
                  onClick={() => sound.playClick()}
                  className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs inline-flex items-center gap-1.5 transition-all"
                >
                  <span>SAT Reading &amp; Writing</span>
                </Link>
                <button
                  type="button"
                  onClick={() => { sound.playClick(); setDesmosOpen(true); }}
                  className="px-4 py-2.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-400/30 font-bold text-xs inline-flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Calculator className="w-3.5 h-3.5" />
                  <span>Desmos</span>
                </button>
              </div>
            </div>

            {/* Cambridge IELTS 2026 Track Card */}
            <div className="relative rounded-[28px] p-6 sm:p-8 bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900 text-white border border-emerald-500/35 shadow-xl overflow-hidden flex flex-col justify-between">
              <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-emerald-400/20 blur-3xl pointer-events-none" />
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-black uppercase tracking-wider">
                    {tx("🎓 Yo'nalish 2 • Cambridge IELTS 19–20", '🎓 Направление 2 • Cambridge IELTS 19–20', '🎓 Track 2 • Cambridge IELTS 19–20')}
                  </span>
                  <span className="font-mono text-xs font-bold text-emerald-400">Band 6.5 – 9.0</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-2">
                  {tx("IELTS Tayyorgarlik & O'yinlar Hubi", 'Хаб подготовки к IELTS и Игры', 'IELTS Prep & Games Hub')}
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed mb-6">
                  {tx(
                    "SAT dan to'liq alohida IELTS ekotizimi: Listening audio simulyatsiyasi, Cambridge 19–20 Reading, Writing Task 1/2, AI Speaking hamda 20 ta C1–C2 Akademik Lab modullari.",
                    'Полностью отдельная экосистема IELTS: аудиосимуляция Listening, тексты Cambridge 19–20 Reading, Writing Task 1/2, AI Speaking и 20 модулей C1–C2 Академ-лаб.',
                    'Dedicated IELTS ecosystem: Listening audio simulations, Cambridge 19–20 Reading passages, Writing Task 1/2, AI Speaking, and 20 C1–C2 Academic Labs.'
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/ielts"
                  onClick={() => sound.playClick()}
                  className="px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 transition-all"
                >
                  <span>{tx("IELTS Hubga O'tish", 'Перейти в IELTS Хаб', 'Open IELTS Hub')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/tests?exam=ielts_reading"
                  onClick={() => sound.playClick()}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs transition-all"
                >
                  IELTS Reading
                </Link>
                <Link
                  href="/tests?exam=ielts_listening"
                  onClick={() => sound.playClick()}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs transition-all"
                >
                  IELTS Listening
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 3. INTERACTIVE LABS & PLATFORM SUITE ================= */}
        <section className="w-full max-w-7xl mx-auto mt-6 scroll-reveal stagger-3 space-y-6">
          <div className="text-center max-w-3xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/25 text-xs font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{tx('Eksklyuziv Ekotizim 2026', 'Эксклюзивная экосистема 2026', 'Exclusive Toolkit 2026')}</span>
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
              {tx('Tayyorgarlikni Tezlashtiruvchi Aqlli Vositalar', 'Умные инструменты для максимального результата', 'Smart Interactive Tools Built for Peak Scores')}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {tx(
                "AI Speaking tahlilchi, Retina Desmos grafik laboratoriya va rasmiy QR-sertifikatlar hammasi bir joyda ishlaydi.",
                'ИИ-экзаменатор Speaking, графический калькулятор Desmos и официальные QR-сертификаты доступны в один клик.',
                'Launch our AI Speaking coach, Retina Desmos graphing studio, 50,000+ audio dictionary, and QR certificates in one click.'
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Card 1: AI Speaking & Voice Lab */}
            <div className="rounded-3xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center justify-center shrink-0">
                    <Headphones className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 dark:text-white text-base">
                      {tx('AI Speaking & Ovoz Studiyasi', 'ИИ Speaking и Голосовая студия', 'AI Speaking & Voice Studio')}
                    </h4>
                    <span className="text-xs text-indigo-600 dark:text-indigo-400 font-bold">
                      {tx('US / UK / AU • Erkak & Ayol spikerlar', 'US / UK / AU • Мужской и женский голос', 'US / UK / AU • Male & Female voices')}
                    </span>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                  {tx(
                    "Mikrofon orqali real vaqtda nutqingizni yozib oling, so'zma-so'z talaffuzni tekshiring va IELTS Band mezonlari asosida darhol baho oling.",
                    'Записывайте речь в реальном времени, проверяйте произношение по словам и получайте мгновенную оценку по критериям IELTS Band.',
                    'Record real spoken answers via microphone, inspect word-level clarity, and receive instant IELTS Band feedback.'
                  )}
                </p>
                <ul className="space-y-2 mb-5 text-xs text-slate-700 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{tx('IELTS Part 1, 2, 3 AI suhbat simulyatori', 'Симулятор IELTS Part 1, 2, 3 с ИИ', 'IELTS Part 1, 2, 3 AI interviewer')}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{tx("Shadowingda har bir so'zni alohida tinglash", 'Озвучка каждого слова в Shadowing', 'Word-by-word instant playback')}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{tx('Leksik boylik va ravonlik tahlili', 'Анализ лексики и беглости речи', 'Lexical richness & fluency scoring')}</span>
                  </li>
                </ul>
              </div>
              <button
                type="button"
                onClick={() => {
                  sound.playClick();
                  setSpeakingAiOpen(true);
                }}
                className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>{tx('AI Speaking Boshlash ➔', 'Запустить AI Speaking ➔', 'Launch AI Speaking ➔')}</span>
              </button>
            </div>

            {/* Card 2: Desmos & Formula Lab */}
            <div className="rounded-3xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20 flex items-center justify-center shrink-0">
                    <Calculator className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 dark:text-white text-base">
                      {tx('Desmos & Formulalar Laboratoriyasi', 'Лаборатория Desmos и формул', 'Desmos & Formula Lab')}
                    </h4>
                    <span className="text-xs text-cyan-600 dark:text-cyan-400 font-bold">
                      {tx('Digital SAT Module 2 Standarti', 'Стандарт Digital SAT Module 2', 'Digital SAT Module 2 Standard')}
                    </span>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                  {tx(
                    "Hard Module 2 parametrli tenglamalarini k-slayder bilan 3 soniyada yeching va College Board rasmiy geometriya formulalaridan foydalaning.",
                    'Решайте сложные уравнения Module 2 с помощью k-слайдера за 3 секунды и используйте официальный лист формул SAT.',
                    'Solve parametric SAT Module 2 equations in seconds using k-sliders alongside the official College Board formula sheet.'
                  )}
                </p>
                <ul className="space-y-2 mb-5 text-xs text-slate-700 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{tx('Kesishish nuqtalari va k-parametr slayder', 'Точки пересечения и k-слайдер', 'Auto intersection & k-parameter slider')}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{tx('SAT Hard Module 2 tayyor andozalari', 'Готовые шаблоны SAT Hard Module 2', 'Ready-to-run SAT Hard Module 2 presets')}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{tx('2D / 3D geometriya va uchburchak formulalari', 'Формулы 2D / 3D геометрии и треугольников', '2D / 3D geometry & special triangles sheet')}</span>
                  </li>
                </ul>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setDesmosOpen(true);
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl font-bold text-xs bg-cyan-600 hover:bg-cyan-700 text-white transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>{tx('Desmosni Ochish ➔', 'Открыть Desmos ➔', 'Open Desmos ➔')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setFormulaOpen(true);
                  }}
                  className="py-2.5 px-3 rounded-xl font-bold text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
                >
                  {tx('Formulalar', 'Формулы', 'Formulas')}
                </button>
              </div>
            </div>

            {/* Card 3: Dictionary, Certificates & Instructor Studio */}
            <div className="rounded-3xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
                    <Award className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-900 dark:text-white text-base">
                      {tx("Sertifikatlar & 50,000+ Lug'at", 'Сертификаты и Словарь 50,000+', 'Certificates & 50,000+ Dictionary')}
                    </h4>
                    <span className="text-xs text-amber-600 dark:text-amber-400 font-bold">
                      {tx('PNG/PDF Diplom & Ustoz Studiyasi', 'PNG/PDF диплом и Студия учителя', 'PNG/PDF Diploma & Instructor Studio')}
                    </span>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                  {tx(
                    "SAT, IELTS, CEFR va TOEFL bo'yicha alohida lug'atlardan o'rganing, yuqori natijalaringiz uchun QR-verifikatsiyali sertifikat yuklab oling.",
                    'Изучайте раздельные словари для SAT, IELTS, CEFR и TOEFL, и скачивайте официальный сертификат с QR-верификацией.',
                    'Study separated vocab banks for SAT, IELTS, CEFR & TOEFL and export QR-verified diplomas in PNG or PDF.'
                  )}
                </p>
                <ul className="space-y-2 mb-5 text-xs text-slate-700 dark:text-slate-300">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{tx("50,500+ akademik so'z (Ovozli talaffuz bilan)", '50,500+ слов с мгновенным аудио', '50,500+ vocab words with instant audio')}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{tx('Klassik & Qirollik Ko‘k PDF diplom shablonlari', 'Дипломы Classic Ivory & Royal Dark', 'Classic Ivory & Royal Dark PDF diplomas')}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{tx("Ustoz Studiyasida shaxsiy test qo'shish", 'Добавление тестов в Студии учителя', 'Custom exam builder in Instructor Studio')}</span>
                  </li>
                </ul>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setDictOpen(true);
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl font-bold text-xs bg-amber-600 hover:bg-amber-700 text-white transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>{tx("Lug'at & Diplom ➔", 'Словарь и Диплом ➔', 'Vocab & Diploma ➔')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setCertModalOpen(true);
                  }}
                  className="py-2.5 px-3 rounded-xl font-bold text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
                >
                  🎓
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.playClick();
                    setAdminModalOpen(true);
                  }}
                  title={tx('Ustoz Studiyasi', 'Студия учителя', 'Instructor Studio')}
                  className="py-2.5 px-3 rounded-xl font-bold text-xs bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-all cursor-pointer"
                >
                  ⚙️
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 4. DYNAMIC DAILY CHALLENGE ("KUN SAVOLI") ================= */}
        <div className="w-full max-w-7xl mx-auto scroll-reveal stagger-2">
          <DailyChallenge />
        </div>

        {/* ================= 5. INTERACTIVE GRANT CALCULATOR ================= */}
        <div className="w-full max-w-7xl mx-auto scroll-reveal stagger-3">
          <GrantCalculator />
        </div>

        {/* ================= 6. SHADOWING STUDIO (200+ ACADEMIC IELTS/SAT DIALOGUES) ================= */}
        <div className="w-full max-w-7xl mx-auto scroll-reveal stagger-4" id="shadowing-studio">
          <ShadowingStudio onOpenModal={() => setShadowingModalOpen(true)} />
        </div>

        {/* ================= 7. IELTS 4 SKILLS HUB & 17 HARD GAMES ARENA ================= */}
        <div className="w-full max-w-7xl mx-auto scroll-reveal stagger-2">
          <IeltsGamesHub />
        </div>

        <div className="w-full max-w-7xl mx-auto scroll-reveal stagger-2">
          <IeltsHubSection />
        </div>

        {/* ================= 8. 6 POWER MODULES SECTION ================= */}
        <section className="w-full py-16 sm:py-20 bg-slate-100/50 dark:bg-slate-900/30 border-y border-slate-200 dark:border-slate-800/60 transition-colors my-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 scroll-reveal stagger-1">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
                {tx('Imkoniyatlar', 'Возможности', 'Capabilities')}
              </span>
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight mt-3">
                {tx('Yuqori Natija Uchun Professional Vositalar', 'Профессиональные инструменты для высокого результата', 'Professional Tools for Peak Scores')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2">
                {tx('Istalgan modulni ochish uchun uning ustiga bosing', 'Нажмите на любой модуль, чтобы открыть его', 'Click any module below to launch it')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8 scroll-reveal stagger-2">

              {/* Feature 1: Digital SAT Math */}
              <Link
                href="/sat"
                onClick={() => sound.playClick()}
                className="p-5 sm:p-7 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-cyan-500 shadow-md shadow-slate-200/40 dark:shadow-none transition-all duration-300 group hover:-translate-y-1.5 hover:shadow-xl cursor-pointer block"
              >
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-cyan-500 dark:group-hover:text-cyan-300 transition-colors flex items-center justify-between">
                  <span>Digital SAT Math (Hard Module 2)</span>
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-cyan-500" />
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  {tx(
                    'Module 1 va Adaptive Hard Module 2 formatida rasmiy College Board savollari, Grid-In javob kiritish va 200–800 ball shkalasi.',
                    'Официальные вопросы College Board в формате Module 1 и Adaptive Hard Module 2, ввод Grid-In и шкала 200–800.',
                    'Official College Board Module 1 & Adaptive Hard Module 2 math exams with Grid-In entry and 200–800 scoring.'
                  )}
                </p>
                <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400 inline-flex items-center gap-1">
                  {tx('SAT Hubga o‘tish →', 'Открыть SAT Хаб →', 'Open SAT Hub →')}
                </span>
              </Link>

              {/* Feature 2: 100% Desmos */}
              <div
                onClick={() => {
                  sound.playClick();
                  setDesmosOpen(true);
                }}
                className="p-5 sm:p-7 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-sky-500 shadow-md shadow-slate-200/40 dark:shadow-none transition-all duration-300 group hover:-translate-y-1.5 hover:shadow-xl cursor-pointer block"
              >
                <div className="w-12 h-12 rounded-2xl bg-sky-500/10 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Calculator className="w-6 h-6" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-sky-500 dark:group-hover:text-sky-300 transition-colors flex items-center justify-between">
                  <span>{tx("100% Saytda O'rnatilgan Desmos", 'Встроенный калькулятор Desmos 100%', '100% Built-In Desmos Calculator')}</span>
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-sky-500" />
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  {tx(
                    "Tashqi tarmoq uzilsa ham to'g'ridan-to'g'ri sayt ichida ishlaydigan HTML5 Canvas grafik kalkulyatori va rasmiy Desmos embed.",
                    'Графический калькулятор на HTML5 Canvas, работающий прямо внутри сайта даже без стабильного внешнего интернета.',
                    'Built-in HTML5 Canvas graphing calculator that plots functions directly inside the app even offline.'
                  )}
                </p>
                <span className="text-xs font-bold text-sky-600 dark:text-sky-400 inline-flex items-center gap-1">
                  {tx('Kalkulyatorni ochish →', 'Открыть калькулятор →', 'Launch Calculator →')}
                </span>
              </div>

              {/* Feature 3: AI Voice Speaking */}
              <div
                onClick={() => {
                  sound.playClick();
                  setSpeakingAiOpen(true);
                }}
                className="p-5 sm:p-7 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 shadow-md shadow-slate-200/40 dark:shadow-none transition-all duration-300 group hover:-translate-y-1.5 hover:shadow-xl cursor-pointer block"
              >
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <BrainCircuit className="w-6 h-6" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-emerald-500 dark:group-hover:text-emerald-300 transition-colors flex items-center justify-between">
                  <span>AI Voice Speaking Partner</span>
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-emerald-500" />
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  {tx(
                    'Cambridge Examiner AI bilan mikrofonda jonli muloqot qiling, talaffuz va ravonligingiz uchun Band 9 tahlilini oling.',
                    'Общайтесь голосом с ИИ-экзаменатором Cambridge в реальном времени и получайте разбор беглости и лексики на Band 9.',
                    'Speak live with Cambridge Examiner AI using your microphone and receive Band 9 fluency and lexical feedback.'
                  )}
                </p>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                  {tx('Jonli gaplashish →', 'Начать диалог →', 'Start Speaking →')}
                </span>
              </div>

              {/* Feature 4: IELTS Gamification */}
              <div
                onClick={() => {
                  sound.playClick();
                  setIeltsGamesOpen(true);
                }}
                className="p-5 sm:p-7 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-amber-500 shadow-md shadow-slate-200/40 dark:shadow-none transition-all duration-300 group hover:-translate-y-1.5 hover:shadow-xl cursor-pointer block"
              >
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Gamepad2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-amber-500 dark:group-hover:text-amber-300 transition-colors flex items-center justify-between">
                  <span>{tx("IELTS Gamification & O'yinlar", 'Игры и геймификация IELTS', 'IELTS Gamification & Arena')}</span>
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-amber-500" />
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  {tx(
                    "Word Match Blitz va Band 8.5 Collocation Hunt o'yinlari orqali akademik lug'atni tezkor o'rganing va XP jamg'aring.",
                    'Изучайте академическую лексику и зарабатывайте XP с помощью игр Word Match Blitz и Band 8.5 Collocation Hunt.',
                    'Master academic vocabulary and earn XP through Word Match Blitz and Band 8.5 Collocation Hunt challenges.'
                  )}
                </p>
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
                  {tx("O'yinlarni o'ynash →", 'Играть в игры →', 'Play Games →')}
                </span>
              </div>

              {/* Feature 5: 6,200+ Separated Tests */}
              <Link
                href="/tests?catalog=1"
                onClick={() => sound.playClick()}
                className="p-5 sm:p-7 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-purple-500 shadow-md shadow-slate-200/40 dark:shadow-none transition-all duration-300 group hover:-translate-y-1.5 hover:shadow-xl cursor-pointer block"
              >
                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-purple-500 dark:group-hover:text-purple-300 transition-colors flex items-center justify-between">
                  <span>{tx('6,200+ Alohida Testlar Kutubxonasi', 'Библиотека из 6,200+ отдельных тестов', '6,200+ Separated Mock Tests')}</span>
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-purple-500" />
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  {tx(
                    'SAT (3,000), IELTS (2,200), CEFR Multilevel (600) va TOEFL iBT (400) — har bir sertifikat uchun alohida to‘liq testlar bazasi.',
                    'SAT (3,000), IELTS (2,200), CEFR (600) и TOEFL iBT (400) — отдельная база полноценных тестов по каждому сертификату.',
                    'SAT (3,000), IELTS (2,200), CEFR Multilevel (600), and TOEFL iBT (400) — isolated mock test banks per certificate.'
                  )}
                </p>
                <span className="text-xs font-bold text-purple-600 dark:text-purple-400 inline-flex items-center gap-1">
                  {tx("6,200+ testlarni ochish →", 'Открыть 6,200+ тестов →', 'Browse 6,200+ Tests →')}
                </span>
              </Link>

              {/* Feature 6: Certificate */}
              <div
                onClick={() => {
                  sound.playClick();
                  setCertModalOpen(true);
                }}
                className="p-5 sm:p-7 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-rose-500 shadow-md shadow-slate-200/40 dark:shadow-none transition-all duration-300 group hover:-translate-y-1.5 hover:shadow-xl cursor-pointer block"
              >
                <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-rose-500 dark:group-hover:text-rose-300 transition-colors flex items-center justify-between">
                  <span>{tx('Rasmiy Verifikatsiyali Sertifikat', 'Официальный проверяемый сертификат', 'Verified Official Certificate')}</span>
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-rose-500" />
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  {tx(
                    'Fil suyagi fonida katta va tiniq imzo bilan professional diplom oling, QR-kod orqali platforma reestridan tekshiring.',
                    'Получите профессиональный диплом в классическом стиле с проверкой в официальном реестре.',
                    'Earn a crisp ivory or royal-gold credential downloadable as PNG/PDF and verifiable in our registry.'
                  )}
                </p>
                <span className="text-xs font-bold text-rose-600 dark:text-rose-400 inline-flex items-center gap-1">
                  {tx("Diplomni ko'rish →", 'Открыть диплом →', 'Preview Diploma →')}
                </span>
              </div>

            </div>
          </div>
        </section>

        {/* ================= 9. PRICING SECTION ================= */}
        <div className="w-full max-w-7xl mx-auto scroll-reveal stagger-2">
          <PricingSection />
        </div>

        {/* ================= 10. FAQ SECTION ================= */}
        <section className="w-full py-16 max-w-4xl mx-auto px-4 sm:px-6 scroll-reveal stagger-3">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400 bg-cyan-50 dark:bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/20">
              FAQ
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight mt-3">
              {tx('Tez-tez Beriladigan Savollar', 'Часто задаваемые вопросы', 'Frequently Asked Questions')}
            </h2>
          </div>

          <div className="space-y-3 sm:space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm transition-all"
              >
                <button
                  onClick={() => {
                    sound.playClick();
                    setOpenFaq(openFaq === idx ? null : idx);
                  }}
                  className="w-full p-4 sm:p-5 text-left font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100 flex items-center justify-between gap-4 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      openFaq === idx ? 'rotate-180 text-cyan-500' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-200 dark:border-slate-800/80 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

      </main>

      {/* Floating 20,000+ Dictionary & Translator Button */}
      <button
        onClick={() => {
          sound.playClick();
          setDictOpen(true);
        }}
        className="fixed bottom-5 right-5 z-40 px-4 py-2.5 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-xl shadow-purple-600/35 flex items-center gap-2 border border-white/20 transition-all hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-md"
        title={tx("50,000+ Rasmiy Lug'at & Barcha Sertifikatlar Tarjimonini ochish", 'Открыть словарь 50,000+ (CEFR • IELTS • SAT • TOEFL)', 'Open 50,000+ Multi-Certificate Dictionary')}
      >
        <BookA className="w-4 h-4 text-white" />
        <span>📖 {tx("Lug'at & Tarjima (50,000+)", 'Словарь и Перевод (50,000+)', 'Dictionary & Translator (50,000+)')}</span>
      </button>

      {/* Footer */}
      <Footer />
    </div>
  );
}
