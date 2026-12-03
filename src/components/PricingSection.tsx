'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Check,
  X as XIcon,
  Sparkles,
  Zap,
  Crown,
  ShieldCheck,
  ArrowRight,
  Flame,
  Award,
  Users,
  CreditCard,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { sound } from '@/lib/sound';
import { useGamification } from '@/lib/xp-store';
import { useAuth } from '@/lib/auth-store';
import { useLanguage } from '@/lib/i18n';
import AuthModal from '@/components/AuthModal';
import confetti from 'canvas-confetti';

export default function PricingSection() {
  const { tx } = useLanguage();
  const { user } = useAuth();
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authReason, setAuthReason] = useState<string | null>(null);
  const [checkoutModalPlan, setCheckoutModalPlan] = useState<any | null>(null);
  const [activatedSuccessPlan, setActivatedSuccessPlan] = useState<string | null>(null);

  const { xp, activePlan, claimPlanWithXP, activatePlanDirectly } = useGamification();

  const handleSelectPlan = (plan: any) => {
    sound.playClick();
    if (!user) {
      setAuthReason(`"${plan.name}" tarifini tanlash va faollashtirish uchun avval tizimda ro'yxatdan o'ting yoki profilingizga kiring.`);
      setAuthModalOpen(true);
      return;
    }

    if (plan.id === 'free') {
      activatePlanDirectly('free');
      setActivatedSuccessPlan("Doimiy Bepul Boshlang'ich");
      return;
    }

    setCheckoutModalPlan(plan);
  };

  const handleConfirmActivation = (planId: 'free' | 'plus' | 'pro' | 'premium', planName: string) => {
    sound.playSuccess();
    activatePlanDirectly(planId);
    setCheckoutModalPlan(null);
    setActivatedSuccessPlan(planName);
    try {
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.55 } });
    } catch {}
  };

  const handleClaimXP = (planId: 'plus' | 'pro' | 'premium', cost: number, planName: string) => {
    sound.playClick();
    if (!user) {
      setAuthReason(`XP bilan tarif faollashtirish uchun avval tizimga kiring.`);
      setAuthModalOpen(true);
      return;
    }

    const ok = claimPlanWithXP(planId, cost);
    if (!ok) {
      alert(`Kechirasiz, ${planName} tarifini faollashtirish uchun sizda yetarli XP mavjud emas.\n\nKerakli: ${cost.toLocaleString()} XP\nSizdagi ball: ${xp.toLocaleString()} XP\n\nKunlik rejalarni bajarib energiya to'plang!`);
    } else {
      setActivatedSuccessPlan(`${planName} (${cost.toLocaleString()} XP bilan)`);
    }
  };

  const studentPlans = [
    {
      id: 'free' as const,
      name: tx('Starter Bepul', 'Стартовый Бесплатный', 'Starter Free'),
      badge: tx("🌿 Tanishuv (0 so'm)", '🌿 Базовый (0 сум)', '🌿 Intro ($0)'),
      tagline: tx("Platforma imkoniyatlarini boshlang'ich darajada sinash uchun", 'Для знакомства с возможностями платформы', 'Explore core SAT & IELTS features for free'),
      priceUSD: 0,
      priceUZS: tx("0 so'm (Doimiy Bepul)", '0 сум (Всегда бесплатно)', '$0 (Forever Free)'),
      periodLabel: period === 'monthly' ? tx('/oy', '/мес', '/mo') : tx('/yil', '/год', '/yr'),
      subText: tx('Cheklangan kunlik kirish', 'Ограниченный дневной доступ', 'Limited daily access'),
      featured: false,
      isVip: false,
      theme: 'emerald',
      cardClass: 'border-2 border-emerald-500/40 bg-gradient-to-b from-emerald-500/[0.04] via-white to-white dark:from-emerald-950/20 dark:via-slate-900 dark:to-slate-900 shadow-lg shadow-emerald-500/5',
      badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
      btnClass: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/25',
      priceClass: 'text-emerald-600 dark:text-emerald-400',
      xpPrice: null,
      features: [
        { text: tx('Kuniga 1 ta demo SAT & 1 ta IELTS Reading testi', '1 демо-тест SAT и 1 тест IELTS Reading в день', '1 daily demo SAT & 1 IELTS Reading test'), ok: true },
        { text: tx('Kunlik 1 ta "Kun Savoli" va B1–B2 asosiy lug\'at', '1 «Вопрос дня» и базовый словарь B1–B2', 'Daily Challenge & B1–B2 vocabulary access'), ok: true },
        { text: tx('Bazaviy Desmos kalkulyatori (2 ta funksiya)', 'Базовый калькулятор Desmos (2 функции)', 'Basic Desmos graphing calculator (2 functions)'), ok: true },
        { text: tx("3 ta bepul IELTS mini-o'yin (Xotira, So'z topish, G'ildirak)", '3 бесплатные мини-игры IELTS', '3 free IELTS mini-games'), ok: true },
        { text: tx('Hard Module 2 va Cambridge 19 ekstremal testlari', 'Сложные тесты Hard Module 2 и Cambridge 19', 'Hard Module 2 & Cambridge 19 extreme exams'), ok: false },
        { text: tx("Test yakunidagi to'liq qadamma-qadam yechimlar", 'Пошаговые разборы после теста', 'Full step-by-step post-exam explanations'), ok: false },
        { text: 'Shadowing Studio & AI Voice Speaking Partner', ok: false },
        { text: tx('Rasmiy QR-kodli PDF sertifikat', 'Официальный PDF-сертификат', 'Verified PDF Certificate'), ok: false },
      ],
    },
    {
      id: 'plus' as const,
      name: tx('Plus Tezkor', 'Plus Быстрый', 'Plus Accelerator'),
      badge: tx('⚡ Mustaqil Mashq', '⚡ Самоподготовка', '⚡ Self-Study'),
      tagline: tx("Qiyin testlar va batafsil yechimlar bilan tez o'sish uchun", 'Для быстрого роста со сложными тестами и разборами', 'Rapid score growth with hard mocks & detailed solutions'),
      priceUSD: period === 'monthly' ? 3 : 29,
      priceUZS: period === 'monthly' ? tx("38 000 so'm/oy", '38 000 сум/мес', '$3/mo') : tx("365 000 so'm/yil", '365 000 сум/год', '$29/yr'),
      periodLabel: period === 'monthly' ? tx('/oy', '/мес', '/mo') : tx('/yil', '/год', '/yr'),
      subText: period === 'monthly' ? tx('Oylik obuna', 'Ежемесячная подписка', 'Monthly billing') : tx('Yillik obuna (-20%)', 'Годовая подписка (-20%)', 'Annual billing (-20%)'),
      featured: false,
      isVip: false,
      theme: 'sky',
      cardClass: 'border-2 border-[#6F90A2]/45 bg-gradient-to-b from-[#6F90A2]/[0.08] via-white to-white dark:from-[#0E1E40]/60 dark:via-slate-900 dark:to-slate-900 shadow-xl shadow-[#0E1E40]/10',
      badgeClass: 'bg-[#6F90A2]/15 text-[#0E1E40] dark:text-[#A9C6D6] border-[#6F90A2]/35',
      btnClass: 'bg-gradient-to-r from-[#557A8E] to-[#0E1E40] hover:brightness-110 text-white shadow-[#0E1E40]/25',
      priceClass: 'text-[#496A7D] dark:text-[#8FB0C3]',
      xpPrice: 15000,
      features: [
        { text: tx('1,500+ SAT Hard Module 2 & IELTS testlar paketi', 'Пакет из 1,500+ тестов SAT Hard Module 2 и IELTS', '1,500+ SAT Hard Module 2 & IELTS mock tests'), ok: true },
        { text: tx("Test yakunida har bir savol uchun to'liq yechim", 'Полный разбор каждого вопроса после теста', 'Full step-by-step review after every test'), ok: true },
        { text: tx("20,000+ CEFR A1–C2 lug'at va Flashcard rejimi", 'Словарь 20,000+ CEFR A1–C2 и карточки', '20,000+ CEFR A1–C2 dictionary & flashcards'), ok: true },
        { text: tx('Desmos k-Slayder va Formulalar varaqasi (tezkor usul)', 'Desmos k-слайдер и лист формул SAT', 'Desmos slider shortcuts & SAT formula sheet'), ok: true },
        { text: tx("8 ta IELTS o'yin (Arqon tortish, Poyga, Baliq ovlash, Savat)", '8 интерактивных игр IELTS', '8 interactive IELTS arena games'), ok: true },
        { text: '200+ Neural Audio Shadowing Studio', ok: false },
        { text: 'AI Voice Speaking Partner', ok: false },
        { text: tx('Grant strategiyasi va PDF diplom', 'Стратегия грантов и PDF-диплом', 'Grant roadmap & PDF Certificate'), ok: false },
      ],
    },
    {
      id: 'pro' as const,
      name: 'Pro Master',
      badge: '⭐ 1500+ & BAND 8.5',
      tagline: tx("To'liq imtihon simulyatori, AI Speaking va barcha o'yinlar", 'Полный симулятор, AI Speaking и все 17 игр', 'Full simulator, AI Speaking & all 17 arena games'),
      priceUSD: period === 'monthly' ? 7 : 67,
      priceUZS: period === 'monthly' ? tx("89 000 so'm/oy", '89 000 сум/мес', '$7/mo') : tx("850 000 so'm/yil", '850 000 сум/год', '$67/yr'),
      periodLabel: period === 'monthly' ? tx('/oy', '/мес', '/mo') : tx('/yil', '/год', '/yr'),
      subText: period === 'monthly' ? tx('Oylik obuna', 'Ежемесячная подписка', 'Monthly billing') : tx('Yillik obuna (-20%)', 'Годовая подписка (-20%)', 'Annual billing (-20%)'),
      featured: true,
      isVip: false,
      theme: 'indigo',
      cardClass: 'border-2 border-[#0E1E40] dark:border-[#6F90A2] ring-4 ring-[#6F90A2]/25 bg-gradient-to-b from-[#0E1E40]/[0.08] via-[#6F90A2]/[0.05] to-white dark:from-[#0E1E40]/85 dark:via-[#142952]/70 dark:to-slate-900 shadow-2xl shadow-[#0E1E40]/30 scale-[1.03]',
      badgeClass: 'bg-[#0E1E40] dark:bg-[#6F90A2] text-white dark:text-[#081022] font-black shadow-md',
      btnClass: 'bg-gradient-to-r from-[#0E1E40] via-[#1B355C] to-[#557A8E] hover:brightness-110 text-white shadow-[#0E1E40]/35',
      priceClass: 'text-[#0E1E40] dark:text-[#9EC0D3]',
      xpPrice: 20000,
      features: [
        { text: tx('Cheksiz 5,250+ Bluebook SAT & Cambridge IELTS 10–20', 'Безлимит: 5,250+ тестов Bluebook SAT и Cambridge 10–20', 'Unlimited 5,250+ Bluebook SAT & Cambridge IELTS 10–20'), ok: true },
        { text: tx('200+ Akademik Shadowing (UK/US/AU ovozlar)', '200+ фраз Shadowing (голоса UK/US/AU)', '200+ Academic Shadowing (UK/US/AU voices)'), ok: true },
        { text: tx('AI Voice Speaking Partner (jonli mikrofon Band 9 tahlil)', 'AI Voice Speaking Partner (анализ на Band 9)', 'AI Voice Speaking Partner (live Band 9 evaluation)'), ok: true },
        { text: tx("Barcha 17 ta IELTS Arena O'yinlari (PRO o'yinlar bilan)", 'Все 17 игр IELTS Арены (включая PRO)', 'All 17 IELTS Arena Games (including PRO)'), ok: true },
        { text: tx('Zaif mavzular diagnostikasi & Score Predictor bashorati', 'Диагностика слабых тем и прогноз баллов', 'Weakness diagnostics & Score Predictor'), ok: true },
        { text: tx('Rasmiy seriya raqamli PNG/PDF sertifikat', 'Официальный сертификат с серийным номером', 'Verified PNG/PDF Certificate with Registry ID'), ok: true },
        { text: tx('Writing Task 1 & 2 insholarini chuqur AI tahlili', 'Глубокий ИИ-разбор эссе Writing Task 1 и 2', 'Deep AI review for Writing Task 1 & 2'), ok: false },
        { text: tx('Ivy League & Top-100 shaxsiy grant mentorligi', 'Персональное менторство Ivy League и Top-100', '1-on-1 Ivy League & Top-100 scholarship mentoring'), ok: false },
      ],
    },
    {
      id: 'premium' as const,
      name: 'VIP Grant Mentor',
      badge: tx('👑 CHEKSIZ VIP GRANT', '👑 БЕЗЛИМИТ VIP ГРАНТ', '👑 UNLIMITED VIP GRANT'),
      tagline: tx('Shaxsiy mentorlik, Writing tahlili va Top-100 universitet granti', 'Личное менторство, проверка эссе и гранты Top-100', 'Personal mentoring, Writing audit & Top-100 scholarships'),
      priceUSD: period === 'monthly' ? 9 : 86,
      priceUZS: period === 'monthly' ? tx("115 000 so'm/oy", '115 000 сум/мес', '$9/mo') : tx("1 090 000 so'm/yil", '1 090 000 сум/год', '$86/yr'),
      periodLabel: period === 'monthly' ? tx('/oy', '/мес', '/mo') : tx('/yil', '/год', '/yr'),
      subText: period === 'monthly' ? tx('Oylik obuna', 'Ежемесячная подписка', 'Monthly billing') : tx('Yillik obuna (-20%)', 'Годовая подписка (-20%)', 'Annual billing (-20%)'),
      featured: false,
      isVip: true,
      theme: 'amber',
      cardClass: 'border-2 border-amber-500 bg-gradient-to-b from-amber-500/[0.08] via-orange-500/[0.03] to-white dark:from-amber-950/30 dark:via-slate-900 dark:to-slate-900 shadow-2xl shadow-amber-500/20',
      badgeClass: 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black shadow-md',
      btnClass: 'bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:brightness-110 text-slate-950 font-black shadow-amber-500/35',
      priceClass: 'text-amber-600 dark:text-amber-400',
      xpPrice: 25000,
      features: [
        { text: tx("YU AI 2026 Shaxsiy Murabbiy (24/7 individual o'quv rejasi)", 'Личный ИИ-наставник YU AI 2026 (план 24/7)', 'YU AI 2026 Personal Coach (24/7 study roadmap)'), ok: true },
        { text: tx('IELTS Writing Task 1 & 2 insholarini Band 9 tahlili', 'Оценка эссе IELTS Writing Task 1 & 2 на Band 9', 'Band 9 IELTS Writing Task 1 & 2 essay feedback'), ok: true },
        { text: tx("Ivy League, MIT & KAIST to'liq grant qo'llanmasi", 'Полное руководство по грантам Ivy League, MIT и KAIST', 'Ivy League, MIT & KAIST full-ride playbook'), ok: true },
        { text: tx('5,000+ savollar va yechimlarni oflayn yuklab olish', 'Доступ к 5,000+ вопросам и разборам', '5,000+ question bank & offline PDF solutions'), ok: true },
        { text: tx('Haftalik shaxsiy VIP mentor natija auditi', 'Еженедельный аудит прогресса от VIP-ментора', 'Weekly VIP mentor score progress audit'), ok: true },
        { text: tx('Oltin muhrli Fil suyagi & Royal VIP diplom', 'VIP диплом с золотой печатью', 'Gold-seal Classic Ivory & Royal VIP Certificate'), ok: true },
        { text: tx("2026 Bluebook & Cambridge yangilanishlariga 1-bo'lib kirish", 'Ранний доступ к обновлениям Bluebook и Cambridge', 'Priority access to 2026 Bluebook & Cambridge updates'), ok: true },
        { text: tx('Ustuvor tezkor server va 24/7 VIP texnik yordam', 'Приоритетный сервер и VIP-поддержка 24/7', 'Priority servers & 24/7 VIP concierge support'), ok: true },
      ],
    },
  ];

  const teacherPlans = [
    {
      id: 'teacher_starter',
      name: tx('Individual Repetitor', 'Частный репетитор', 'Private Tutor'),
      badge: tx('👨‍🏫 Yakka Ustoz', '👨‍🏫 Репетитор', '👨‍🏫 Solo Tutor'),
      tagline: tx('Shaxsiy guruhlar bilan ishlovchi repetitor ustozlar uchun', 'Для репетиторов, работающих с мини-группами', 'Built for private tutors managing student cohorts'),
      priceUSD: period === 'monthly' ? 5 : 48,
      priceUZS: period === 'monthly' ? tx("64 000 so'm/oy", '64 000 сум/мес', '$5/mo') : tx("615 000 so'm/yil", '615 000 сум/год', '$48/yr'),
      periodLabel: period === 'monthly' ? tx('/oy', '/мес', '/mo') : tx('/yil', '/год', '/yr'),
      subText: period === 'monthly' ? tx('Oylik obuna', 'Ежемесячная подписка', 'Monthly billing') : tx('Yillik obuna (-20%)', 'Годовая подписка (-20%)', 'Annual billing (-20%)'),
      featured: false,
      isVip: false,
      cardClass: 'border-2 border-cyan-500/40 bg-gradient-to-b from-cyan-500/[0.04] via-white to-white dark:from-cyan-950/20 dark:via-slate-900 dark:to-slate-900 shadow-lg',
      badgeClass: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
      btnClass: 'bg-cyan-600 hover:bg-cyan-700 text-white shadow-cyan-600/25',
      priceClass: 'text-cyan-600 dark:text-cyan-400',
      xpPrice: null,
      features: [
        { text: tx("15 nafargacha o'quvchi va 2 ta guruh boshqaruvi", 'До 15 учеников и управление 2 группами', 'Up to 15 students & 2 cohorts'), ok: true },
        { text: tx('Ustoz Test Studiyasida mualliflik SAT/IELTS testlari tuzish', 'Создание авторских тестов SAT/IELTS', 'Author custom SAT & IELTS tests in Teacher Studio'), ok: true },
        { text: tx("Har bir o'quvchining xatolar statistikasi", 'Статистика ошибок по каждому ученику', 'Per-student mistake diagnostics'), ok: true },
        { text: tx("5,000+ bankdan uyga vazifa to'plami yaratish", 'Генерация домашних заданий из базы 5,000+', 'Assign homework from the 5,000+ question bank'), ok: true },
        { text: tx('White-Label brending va markaz logotipi', 'Брендинг White-Label и логотип центра', 'White-label school branding'), ok: false },
      ],
    },
    {
      id: 'teacher_pro',
      name: tx("O'quv Markaz Enterprise", 'Учебный центр Enterprise', 'Academy Enterprise'),
      badge: tx("🏫 O'quv Markaz & Maktab", '🏫 Центр и Школа', '🏫 Center & School'),
      tagline: tx('Katta filiallar, jonli sinf musobaqalari va rasmiy brending uchun', 'Для филиалов, живых турниров и официального брендинга', 'Built for academies, schools & live competitions'),
      priceUSD: period === 'monthly' ? 19 : 182,
      priceUZS: period === 'monthly' ? tx("245 000 so'm/oy", '245 000 сум/мес', '$19/mo') : tx("2 350 000 so'm/yil", '2 350 000 сум/год', '$182/yr'),
      periodLabel: period === 'monthly' ? tx('/oy', '/мес', '/mo') : tx('/yil', '/год', '/yr'),
      subText: period === 'monthly' ? tx('Oylik obuna', 'Ежемесячная подписка', 'Monthly billing') : tx('Yillik obuna (-20%)', 'Годовая подписка (-20%)', 'Annual billing (-20%)'),
      featured: true,
      isVip: false,
      cardClass: 'border-2 border-indigo-500 ring-4 ring-indigo-500/20 bg-gradient-to-b from-indigo-500/[0.08] via-white to-white dark:from-indigo-950/35 dark:via-slate-900 dark:to-slate-900 shadow-2xl',
      badgeClass: 'bg-indigo-600 text-white font-black',
      btnClass: 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110 text-white shadow-indigo-600/30',
      priceClass: 'text-indigo-600 dark:text-indigo-400',
      xpPrice: null,
      features: [
        { text: tx("Cheksiz guruhlar va 250+ faol o'quvchilar kabineti", 'Безлимитные группы и до 250+ активных учеников', 'Unlimited cohorts & 250+ student seats'), ok: true },
        { text: tx("O'quv markazning o'z logotipi va White-Label sertifikatlari", 'Логотип центра и White-Label сертификаты', 'Custom center logo & white-label certificates'), ok: true },
        { text: tx('Butun sinf uchun jonli IELTS & SAT musobaqalari (Live)', 'Живые турниры IELTS и SAT для всего класса', 'Live classroom IELTS & SAT tournaments'), ok: true },
        { text: tx('Oylik avtomatik Diagnostic Mock imtihon va reyting jadvali', 'Ежемесячные диагностические Mock-тесты и рейтинг', 'Monthly diagnostic mocks & cohort leaderboard'), ok: true },
        { text: tx('24/7 Priority texnik va metodik kurator yordami', 'Приоритетная поддержка 24/7 и куратор', '24/7 priority technical & curriculum support'), ok: true },
      ],
    },
  ];

  return (
    <section id="yu-pricing-section" className="w-full py-20 bg-slate-100/50 dark:bg-slate-950 relative overflow-hidden transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-50 dark:bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 dark:text-cyan-400 text-xs font-bold uppercase tracking-wider mb-3">
            <Zap className="w-4 h-4" /> {tx('Shaffof & Professional Tariflar (2026 Standart)', 'Прозрачные тарифы (Стандарт 2026)', 'Transparent Plans (2026 Standard)')}
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            {tx('Maqsadli Natijangizga Mos Tarifni Tanlang', 'Выберите тариф под вашу целевую оценку', 'Choose a Plan Built for Your Target Score')}
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-3">
            {tx(
              "Pul to'lash orqali yoki platformada topshiriqlarni bajarib XP energiya bilan obunani faollashtiring!",
              'Активируйте подписку оплатой или бесплатно за XP, выполняя задания на платформе!',
              'Unlock plans via payment or earn free XP energy by completing challenges and mock exams!'
            )}
          </p>
        </div>

        {/* Dual Control Switchers (Role & Period) */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">

          {/* Role Switcher */}
          <div className="p-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center">
            <button
              onClick={() => { sound.playClick(); setRole('student'); }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
                role === 'student'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>{tx('Abituriyent & Talaba', 'Ученикам и Студентам', 'Students & Applicants')}</span>
            </button>
            <button
              onClick={() => { sound.playClick(); setRole('teacher'); }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 ${
                role === 'teacher'
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>{tx("Ustoz & O'quv Markaz", 'Учителям и Центрам', 'Teachers & Schools')}</span>
            </button>
          </div>

          {/* Period Switcher */}
          <div className="p-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center">
            <button
              onClick={() => { sound.playClick(); setPeriod('monthly'); }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                period === 'monthly'
                  ? 'bg-slate-800 text-white dark:bg-slate-800 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tx("Oylik to'lov", 'Ежемесячно', 'Monthly')}
            </button>
            <button
              onClick={() => { sound.playClick(); setPeriod('yearly'); }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                period === 'yearly'
                  ? 'bg-slate-800 text-white dark:bg-slate-800 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tx("Yillik to'lov (-20%)", 'Годовой (-20%)', 'Annual (-20%)')}
            </button>
          </div>

        </div>

        {/* Pricing Cards Grid */}
        <div className={`grid grid-cols-1 ${role === 'student' ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-2 max-w-4xl mx-auto'} gap-6 items-stretch`}>
          
          {(role === 'student' ? studentPlans : teacherPlans).map((plan) => {
            const isCurrent = activePlan === plan.id;

            return (
              <div
                key={plan.id}
                className={`relative rounded-3xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 ${
                  (plan as any).cardClass ||
                  (plan.featured
                    ? 'bg-white dark:bg-slate-900 border-2 border-indigo-500 shadow-xl shadow-indigo-500/10 scale-[1.02]'
                    : plan.isVip
                    ? 'bg-white dark:bg-slate-900 border-2 border-amber-500 shadow-xl shadow-amber-500/10'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm')
                }`}
              >
                {/* Popular / VIP Badge */}
                {plan.featured && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#0E1E40] via-[#1E3B6E] to-[#557A8E] text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-wider shadow-lg shadow-[#0E1E40]/35 border border-[#8FB0C3]/40">
                    {tx('★ Tavsiya Etilgan', '★ Рекомендуем', '★ Recommended')}
                  </div>
                )}
                {plan.isVip && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-slate-950 text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-wider shadow-lg shadow-amber-500/30">
                    {tx('👑 Cheksiz VIP', '👑 Безлимит VIP', '👑 Unlimited VIP')}
                  </div>
                )}

                <div>
                  {/* Badge & Title */}
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${(plan as any).badgeClass || 'text-slate-500 border-slate-200'}`}>
                      {plan.badge}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                        {tx('Joriy Tarif', 'Текущий тариф', 'Current Plan')}
                      </span>
                    )}
                  </div>

                  <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">{plan.name}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-6 min-h-[34px] leading-relaxed">
                    {plan.tagline}
                  </p>

                  {/* Price Box */}
                  <div className="mb-6 p-4 rounded-2xl bg-slate-50 dark:bg-slate-850/80 border border-slate-200 dark:border-slate-800 shadow-inner">
                    <div className="flex items-baseline justify-start gap-1">
                      <span className="text-4xl font-black text-slate-900 dark:text-white font-mono tracking-tight">
                        ${plan.priceUSD}
                      </span>
                      <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 font-sans">
                        {plan.periodLabel}
                      </span>
                    </div>

                    <div className={`mt-2 text-xs font-bold ${(plan as any).priceClass || 'text-cyan-600 dark:text-cyan-400'}`}>
                      {plan.priceUZS}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {plan.subText}
                    </div>
                  </div>

                  <div className="w-full h-px bg-slate-200 dark:bg-slate-800 mb-6" />

                  {/* Feature List */}
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feat, fIdx) => (
                      <li
                        key={fIdx}
                        className={`flex items-start gap-2.5 text-xs sm:text-[13px] leading-snug ${
                          feat.ok
                            ? 'text-slate-800 dark:text-slate-200 font-medium'
                            : 'text-slate-400 dark:text-slate-600 line-through opacity-70'
                        }`}
                      >
                        {feat.ok ? (
                          <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        ) : (
                          <XIcon className="w-4 h-4 text-slate-400 dark:text-slate-600 shrink-0 mt-0.5" />
                        )}
                        <span>{feat.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Bottom Actions */}
                <div className="space-y-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <button
                    onClick={() => handleSelectPlan(plan)}
                    className={`w-full py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md ${
                      isCurrent
                        ? 'bg-emerald-600 text-white shadow-emerald-600/30'
                        : (plan as any).btnClass || 'bg-slate-900 dark:bg-slate-800 text-white hover:bg-slate-800'
                    }`}
                  >
                    <span>
                      {isCurrent
                        ? tx('✓ Sizda faol tarif', '✓ Активный тариф', '✓ Active Plan')
                        : plan.id === 'free'
                        ? tx('Doimiy Bepul Kirish', 'Бесплатный доступ', 'Start Free')
                        : `${plan.name} — ${tx('Tanlash', 'Выбрать', 'Select')}`}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {/* XP Claim Button */}
                  {plan.xpPrice !== null && (
                    <button
                      onClick={() => handleClaimXP(plan.id, plan.xpPrice!, plan.name)}
                      className="w-full py-2.5 px-3 rounded-xl font-bold text-xs bg-slate-50 dark:bg-slate-900 border border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span>{plan.xpPrice.toLocaleString()} XP {tx('Bilan Faollashtirish', 'Активировать за XP', 'Unlock with XP')}</span>
                    </button>
                  )}
                </div>

              </div>
            );
          })}

        </div>

      </div>

      {/* Checkout & Plan Activation Modal */}
      {checkoutModalPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-900 dark:text-white space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center border border-cyan-500/20">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black">{checkoutModalPlan.name} — {tx('Tarifni Faollashtirish', 'Активация тарифа', 'Activate Plan')}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{tx("YU Academy 2026 Xavfsiz To'lov & Ekotizim", 'Безопасная оплата YU Academy 2026', 'YU Academy 2026 Secure Checkout')}</p>
                </div>
              </div>
              <button
                onClick={() => setCheckoutModalPlan(null)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl"
              >
                <XIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Plan Info Summary */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 dark:text-slate-400 font-medium">{tx('Foydalanuvchi:', 'Пользователь:', 'Account:')}</span>
                <span className="font-bold text-slate-900 dark:text-white">{user?.name} ({user?.email})</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 dark:text-slate-400 font-medium">{tx('Tanlangan muddat:', 'Срок:', 'Billing Cycle:')}</span>
                <span className="font-bold text-slate-900 dark:text-white">{period === 'monthly' ? tx('1 Oylik obuna', '1 месяц', '1 Month') : tx('1 Yillik obuna (-20%)', '1 год (-20%)', '1 Year (-20%)')}</span>
              </div>
              <div className="flex justify-between items-center text-sm pt-2 border-t border-slate-200 dark:border-slate-700">
                <span className="font-bold text-slate-700 dark:text-slate-300">{tx("To'lov summasi:", 'Сумма:', 'Total:')}</span>
                <span className="text-lg font-black text-cyan-600 dark:text-cyan-400">{checkoutModalPlan.priceUZS} (${checkoutModalPlan.priceUSD})</span>
              </div>
            </div>

            {/* Activation Options */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block uppercase tracking-wider">
                {tx("Qulay to'lov yoki sinov usulini tanlang:", 'Выберите удобный способ активации:', 'Choose payment or instant trial activation:')}
              </span>

              {/* Instant 1-Click Demo Activation */}
              <button
                onClick={() => handleConfirmActivation(checkoutModalPlan.id, checkoutModalPlan.name)}
                className="w-full p-4 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 text-slate-950 font-black text-sm flex items-center justify-between shadow-lg shadow-cyan-500/25 hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2.5">
                  <Zap className="w-5 h-5 fill-slate-950" />
                  <span>{tx('1-Sekundda Darhol Faollashtirish (Sinov)', 'Мгновенная активация (Пробный доступ)', 'Instant 1-Click Activation (Demo)')}</span>
                </div>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Online Payment Providers */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => handleConfirmActivation(checkoutModalPlan.id, checkoutModalPlan.name)}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-cyan-500 dark:hover:border-cyan-500 text-left transition-all flex items-center gap-2.5 cursor-pointer bg-white dark:bg-slate-800"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <span className="text-xs font-bold">Payme / Click</span>
                </button>
                <button
                  onClick={() => handleConfirmActivation(checkoutModalPlan.id, checkoutModalPlan.name)}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-cyan-500 dark:hover:border-cyan-500 text-left transition-all flex items-center gap-2.5 cursor-pointer bg-white dark:bg-slate-800"
                >
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 shrink-0" />
                  <span className="text-xs font-bold">Uzcard / Humo / Visa</span>
                </button>
              </div>
            </div>

            <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
              🔒 256-bit SSL xavfsizlik protokoli bilan himoyalangan. Barcha huquqlar kafolatlangan.
            </p>
          </div>
        </div>
      )}

      {/* Activated Success Modal */}
      {activatedSuccessPlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center border border-emerald-500/30">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Tarif Muvaffaqiyatli Faollashtirildi! 🎉
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Sizning <b>{activatedSuccessPlan}</b> obunangiz to&apos;liq yoqildi. Barcha cheklovsiz imkoniyatlar siz uchun ochiq!
            </p>
            <div className="pt-2">
              <button
                onClick={() => setActivatedSuccessPlan(null)}
                className="w-full py-3 rounded-xl bg-slate-900 dark:bg-slate-800 text-white font-bold text-xs hover:bg-slate-800 transition-all cursor-pointer"
              >
                Ajoyib, tushunarli!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Auth Modal Trigger when user is not logged in */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        defaultTab="register"
        defaultRole={role}
      />
    </section>
  );
}
