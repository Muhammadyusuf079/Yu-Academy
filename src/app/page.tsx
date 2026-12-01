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
  const { t } = useLanguage();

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
      q: "YU Academy platformasi College Board 2026 Bluebook imtihoniga qanchalik mos keladi?",
      a: "Platformamiz 100% rasmiy 2026-yilgi Digital SAT Bluebook standartlariga moslashtirilgan: Math (44 ta savol = Module 1: 22 + Module 2 Adaptive: 22) va Reading/Writing (54 ta savol = Module 1: 27 + Module 2: 27). Shuningdek, College Board ruxsat bergan to'liq Desmos grafik kalkulyatori va formulalar varaqasi o'rnatilgan.",
    },
    {
      q: "Shadowing studiyasida multfilmlarni qanday o'rganish mumkin?",
      a: "Shadowing Studio bo'limida siz Hotel Transylvania, Kung Fu Panda, The Lion King, Shrek kabi 20+ sevimli multfilmlarning 200 dan ortiq jonli dialoglarini tanlashingiz, qiz bola yoki o'g'il bola ovozida tinglab, mikrofonda talaffuzingizni tekshirishingiz va xato aytilgan har bir so'zning to'g'ri audio talaffuzini eshitishingiz mumkin.",
    },
    {
      q: "AI Voice Speaking trenajyori odam bilan qanday gaplashadi?",
      a: "Brauzeringizdagi mikrofon orqali Web Speech Recognition va Speech Synthesis yordamida AI imtihon oluvchi (Cambridge Examiner) sizga real vaqtda Part 1, 2, 3 savollarini beradi, siz javob berganingizda talaffuz, ravonlik va leksik boyligingizni tahlil qilib, Band 9 ideal namunasini ko'rsatadi.",
    },
    {
      q: "Ustozlar va o'quvchilar uchun qanday imkoniyatlar mavjud?",
      a: "O'quvchilar 5,000+ qiyin darajadagi test topshirib sertifikat va grant strategiyasini olishlari, ustozlar esa o'z hisoblariga kirib, 'Ustoz Test Studiyasi' orqali yangi SAT va IELTS testlarini qo'shishlari mumkin.",
    },
    {
      q: "O'rnatilgan Desmos kalkulyatori internet sekin bo'lsa ham ishlaydimi?",
      a: "Ha! Platformamizda 100% sayt ichida ishlaydigan HTML5 Canvas grafik dvigateli o'rnatilgan bo'lib, u parabolalar, chiziqli tizimlar va ildizlarni hatto oflayn yoki cheklovli internetda ham uzluksiz chizib beradi.",
    },
    {
      q: "Sertifikatdagi imzolar va rasmiy verifikatsiya qanday ishlaydi?",
      a: "Har bir test yakunida unikal QR-kodli va seriya raqamli rasmiy 'Certificate of Achievement' beriladi. Diplom klassik fil suyagi fonida yuqori sifatli katta va tiniq imzo bilan chop etiladi yoki PDF tarzida saqlanadi.",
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
                "Rasmiy College Board Bluebook va Cambridge standartlari, o'rnatilgan Desmos grafik kalkulyatori, 5,000+ yangi savollar bazasi, 200+ multfilm Shadowing studiyasi va xatolarni tahlil qiluvchi Yu AI murabbiyi."
              )}
            </p>

            {/* Call-to-action & Live Student Counter row (SAT & IELTS Separated) */}
            <div className="topqir-cta-social-row">
              <Link
                href="/tests?exam=sat_math"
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
                <span>{t('hero_shadowing_btn', '🎙️ Shadowing Studio (200+ Rasmiy Gap)')}</span>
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
                <strong>50,000+</strong>
                <span>{t('stat_tests', 'Topshirilgan testlar & modullar')}</span>
              </div>
              <div className="hero-stat-col">
                <strong>5,750+</strong>
                <span>{t('stat_bank', '2026 Rasmiy qiyin savollar bazasi')}</span>
              </div>
              <div className="hero-stat-col">
                <strong>+3,000 XP</strong>
                <span>≤ 3 ta xato bilan test tugatsangiz</span>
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
              { title: 'IELTS Reading', sub: 'Cambridge 19–20', emoji: '🎓', href: '/tests?exam=ielts_reading', accent: 'hover:border-emerald-500' },
              { title: 'IELTS Listening', sub: 'Audio Tuzoqlar', emoji: '🎧', href: '/tests?exam=ielts_listening', accent: 'hover:border-teal-500' },
              { title: 'Desmos Studio', sub: 'Retina Kalkulyator', emoji: '🧮', onClick: () => setDesmosOpen(true), accent: 'hover:border-sky-500' },
              { title: '17 IELTS O‘yin', sub: 'C1–C2 Arena', emoji: '🎮', href: '/ielts#ielts-games-hub', accent: 'hover:border-rose-500' },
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

        {/* ================= 2. 3-STEP PROCESS WORKFLOW ================= */}
        <section className="topqir-workflow-steps scroll-reveal stagger-2 w-full max-w-4xl mx-auto">
          <div className="workflow-step-item group cursor-default">
            <div className="step-circle step-circle-purple group-hover:scale-110 transition-transform">
              <span>🎯</span>
            </div>
            <h4>1. Maqsadni tanlang</h4>
            <p>SAT (1500+), IELTS (8.5) yoki fan modullarini tanlang</p>
          </div>

          <div className="workflow-connector-line" />

          <div className="workflow-step-item group cursor-default">
            <div className="step-circle step-circle-violet group-hover:scale-110 transition-transform">
              <span>⚡</span>
            </div>
            <h4>2. Mashq qiling</h4>
            <p>Desmos, interaktiv trenajyorlar va AI yordamida yeching</p>
          </div>

          <div className="workflow-connector-line" />

          <div className="workflow-step-item group cursor-default">
            <div className="step-circle step-circle-orange group-hover:scale-110 transition-transform">
              <span>🏆</span>
            </div>
            <h4>3. Natijaga erishing!</h4>
            <p>Rasmiy Bluebook simulyatori bilan eng yuqori ball oling</p>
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
                    🎯 Yo&apos;nalish 1 • Digital SAT 2026
                  </span>
                  <span className="font-mono text-xs font-bold text-cyan-400">400 – 1600 Ball</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-2">
                  Digital SAT Bluebook Ekotizimi
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
                  Faqat SAT uchun ajratilgan: Hard Module 2 Matematika, Reading &amp; Writing, o&apos;rnatilgan Retina Desmos kalkulyatori, College Board formulalari va har bir savolning batafsil yechimi.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/tests?exam=sat_math"
                  onClick={() => sound.playClick()}
                  className="px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 transition-all"
                >
                  <span>SAT Math Hard</span>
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
                    🎓 Yo&apos;nalish 2 • Cambridge IELTS 19
                  </span>
                  <span className="font-mono text-xs font-bold text-emerald-400">Band 6.5 – 9.0</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-2">
                  IELTS Tayyorgarlik &amp; O&apos;yinlar Hubi
                </h2>
                <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed mb-6">
                  SAT dan to&apos;liq alohida IELTS ekotizimi: Listening audio simulyatsiyasi, Cambridge 19 Reading, Writing Task 1/2, AI Speaking hamda 17 ta qiyin C1–C2 o&apos;yinlari.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/ielts"
                  onClick={() => sound.playClick()}
                  className="px-5 py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 transition-all"
                >
                  <span>IELTS Hubga O&apos;tish</span>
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

        {/* ================= 3. SECTION HEADING WITH 3-COLOR DASHES ================= */}
        <div className="topqir-section-heading scroll-reveal stagger-3 w-full max-w-3xl mx-auto mt-6">
          <h3 className="dark:text-white">YU Academy kimlar uchun?</h3>
          <div className="three-color-dashes">
            <span className="dash-blue" />
            <span className="dash-purple" />
            <span className="dash-red" />
          </div>
          <p className="dark:text-slate-400">
            YU Academy — ta&apos;lim jarayonini zamonaviy texnologiyalar va interaktivlik orqali yuqori natijaga eltuvchi platforma
          </p>
        </div>

        {/* 3 Audience Cards */}
        <div className="topqir-audience-grid max-w-7xl mx-auto w-full scroll-reveal stagger-4">
          
          {/* Audience 1: Teachers */}
          <div className="audience-card card-teacher dark:bg-slate-900 dark:border-slate-800 hover-card-pop">
            <div className="audience-card-header">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-2xl font-bold">
                👨‍🏫
              </div>
              <div>
                <h4 className="font-extrabold text-slate-900 dark:text-white">O&apos;qituvchilar va Repetitorlar</h4>
                <span className="text-xs text-indigo-600 dark:text-indigo-400 font-bold">Darslarni yuqori darajaga olib chiqing</span>
              </div>
            </div>
            <p className="audience-desc-text text-slate-600 dark:text-slate-300">
              O&apos;quvchilar e&apos;tiborini 100% jalb qiluvchi interaktiv testlar, Desmos metodikasi va sinf natijalarini real vaqtda monitoring qilish.
            </p>
            <ul className="space-y-2 mb-5 text-xs text-slate-700 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Jonli sinf musobaqalari va guruhlar</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Ustoz Studiyasida 1 soniyada test tuzish</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>O&apos;quvchilar reytingi va o&apos;zlashtirish tahlillari</span>
              </li>
            </ul>
            <button
              onClick={() => {
                sound.playClick();
                setAdminModalOpen(true);
              }}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-indigo-600 hover:bg-indigo-700 text-white transition-all shadow-md mt-auto cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>Ustoz sifatida boshlash ➔</span>
            </button>
          </div>

          {/* Audience 2: Students */}
          <div className="audience-card card-student dark:bg-slate-900 dark:border-slate-800 hover-card-pop">
            <div className="audience-card-header">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-2xl font-bold">
                👨‍🎓
              </div>
              <div>
                <h4 className="font-extrabold text-slate-900 dark:text-white">O&apos;quvchilar va Abituriyentlar</h4>
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold">1500+ SAT va 8.5 IELTS sari</span>
              </div>
            </div>
            <p className="audience-desc-text text-slate-600 dark:text-slate-300">
              Zerikarli yodlashdan voz keching! Interaktiv trenajyorlar, formula sirlari va AI murabbiy yordamida xatolarni o&apos;z vaqtida to&apos;g&apos;irlang.
            </p>
            <ul className="space-y-2 mb-5 text-xs text-slate-700 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>200+ rasmiy IELTS &amp; SAT Shadowing Studio</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Rasmiy 2026 Bluebook &amp; CD-IELTS simulyatori</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>O&apos;rnatilgan Desmos va qadamma-qadam yechimlar</span>
              </li>
            </ul>
            <Link
              href="/tests"
              onClick={() => sound.playClick()}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-md mt-auto cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>O&apos;quvchi sifatida boshlash ➔</span>
            </Link>
          </div>

          {/* Audience 3: Schools & Parents */}
          <div className="audience-card card-institution dark:bg-slate-900 dark:border-slate-800 hover-card-pop">
            <div className="audience-card-header">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center text-2xl font-bold">
                🏫
              </div>
              <div>
                <h4 className="font-extrabold text-slate-900 dark:text-white">O&apos;quv Markazlari va Maktablar</h4>
                <span className="text-xs text-amber-600 dark:text-amber-400 font-bold">Shaffof va real natijalar nazorati</span>
              </div>
            </div>
            <p className="audience-desc-text text-slate-600 dark:text-slate-300">
              Butun markaz yoki maktab bo&apos;yicha o&apos;quvchilarning real tayyorgarlik darajasi, zaif mavzular tahlili va shaffof ball prognozi.
            </p>
            <ul className="space-y-2 mb-5 text-xs text-slate-700 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Guruhlar va sinflar monitoring boshqaruv paneli</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Rasmiy ball bashorati (SAT 400–1600, IELTS 0–9.0)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Xalqaro universitetlar grant kalkulyatori</span>
              </li>
            </ul>
            <button
              onClick={() => {
                sound.playClick();
                document.getElementById('yu-pricing-section')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-amber-600 hover:bg-amber-700 text-white transition-all shadow-md mt-auto cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>Tariflarni ko&apos;rish ➔</span>
            </button>
          </div>

        </div>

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
                Imkoniyatlar
              </span>
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-slate-900 dark:text-white tracking-tight mt-3">
                Yuqori Natija Uchun Professional Vositalar
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-2">
                Istalgan modulni ochish uchun uning ustiga bosing
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8 scroll-reveal stagger-2">
              
              {/* Feature 1: Digital SAT Math */}
              <Link
                href="/tests?exam=sat_math"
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
                  Module 1 va Adaptive Hard Module 2 formatida rasmiy College Board savollari, Grid-In javob kiritish va 200–800 ball shkalasi.
                </p>
                <span className="text-xs font-bold text-cyan-600 dark:text-cyan-400 inline-flex items-center gap-1">
                  Testni boshlash &rarr;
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
                  <span>100% Saytda O&apos;rnatilgan Desmos</span>
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-sky-500" />
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  Tashqi tarmoq uzilsa ham to&apos;g&apos;ridan-to&apos;g&apos;ri sayt ichida ishlaydigan HTML5 Canvas grafik kalkulyatori va rasmiy Desmos embed.
                </p>
                <span className="text-xs font-bold text-sky-600 dark:text-sky-400 inline-flex items-center gap-1">
                  Kalkulyatorni ochish &rarr;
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
                  Cambridge Examiner AI bilan mikrofonda jonli muloqot qiling, talaffuz va ravonligingiz uchun Band 9 tahlilini oling.
                </p>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
                  Jonli gaplashish &rarr;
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
                  <span>IELTS Gamification &amp; O&apos;yinlar</span>
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-amber-500" />
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  Word Match Blitz va Band 8.5 Collocation Hunt o&apos;yinlari orqali akademik lug&apos;atni tezkor o&apos;rganing va XP jamg&apos;aring.
                </p>
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 inline-flex items-center gap-1">
                  O&apos;yinlarni o&apos;ynash &rarr;
                </span>
              </div>

              {/* Feature 5: 5,000+ Questions */}
              <Link
                href="/questions"
                onClick={() => sound.playClick()}
                className="p-5 sm:p-7 rounded-3xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-purple-500 shadow-md shadow-slate-200/40 dark:shadow-none transition-all duration-300 group hover:-translate-y-1.5 hover:shadow-xl cursor-pointer block"
              >
                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-purple-500 dark:group-hover:text-purple-300 transition-colors flex items-center justify-between">
                  <span>5,000+ Qiyin Savollar Banki</span>
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-purple-500" />
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  Barcha Hard Module 2 va Cambridge 19 modullarini qamrab olgan keng qamrovli qiyin savollar bazasi va qadamma-qadam yechimlar.
                </p>
                <span className="text-xs font-bold text-purple-600 dark:text-purple-400 inline-flex items-center gap-1">
                  Kategoriyalarni ko&apos;rish &rarr;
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
                  <span>Rasmiy Verifikatsiyali Sertifikat</span>
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-rose-500" />
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                  Fil suyagi fonida katta va tiniq imzo bilan professional diplom oling, QR-kod orqali platforma reestridan tekshiring.
                </p>
                <span className="text-xs font-bold text-rose-600 dark:text-rose-400 inline-flex items-center gap-1">
                  Diplomni ko&apos;rish &rarr;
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
              Tez-tez Beriladigan Savollar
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

      {/* Floating 20,000+ Dictionary & Translator Button (Exact Match to User Screenshot) */}
      <button
        onClick={() => {
          sound.playClick();
          setDictOpen(true);
        }}
        className="fixed bottom-5 right-5 z-40 px-4 py-2.5 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs shadow-xl shadow-purple-600/35 flex items-center gap-2 border border-white/20 transition-all hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-md"
        title="20,000+ Rasmiy Lug'at & CEFR A1-C2 Tarjimonini ochish"
      >
        <BookA className="w-4 h-4 text-white" />
        <span>📖 Lug&apos;at &amp; Tarjima (20,000+)</span>
      </button>

      {/* Footer */}
      <Footer />
    </div>
  );
}
