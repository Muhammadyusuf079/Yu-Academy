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
import { applyServerUserOverride, useGamification } from '@/lib/xp-store';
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

  const [promoCode, setPromoCode] = useState('');
  const [promoStatus, setPromoStatus] = useState('');
  const [redeeming, setRedeeming] = useState(false);

  async function redeemPromo(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRedeeming(true);
    setPromoStatus('');
    try {
      const response = await fetch('/api/promo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promoCode }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setPromoStatus(result.error || 'Promo-kodni ishlatib bo‘lmadi.');
        return;
      }
      applyServerUserOverride({ ...result.user, forceApply: true });
      setPromoCode('');
      setPromoStatus(result.rewardDescription);
    } catch {
      setPromoStatus('Serverga ulanib bo‘lmadi. Qayta urinib ko‘ring.');
    } finally {
      setRedeeming(false);
    }
  }

  const { xp, activePlan, claimPlanWithXP, activatePlanDirectly } = useGamification();

  const handleSelectPlan = (plan: any) => {
    sound.playClick();
    if (!user) {
      setAuthReason(`"${plan.name}" tarifini tanlash va faollashtirish uchun avval tizimda ro'yxatdan o'ting yoki profilingizga kiring.`);
      setAuthModalOpen(true);
      return;
    }

    if (user.verified) {
      setPromoStatus('Tarifni promo-kod yoki admin orqali faollashtirishingiz mumkin.');
      document.getElementById('pricing-promo')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }

    if (plan.id === 'free') {
      activatePlanDirectly('free');
      setActivatedSuccessPlan("Doimiy Bepul Boshlang'ich");
      return;
    }

    setCheckoutModalPlan(plan);
  };

  const handleConfirmActivation = (
    planId: 'free' | 'plus' | 'pro' | 'premium' | 'teacher_starter' | 'teacher_pro',
    planName: string
  ) => {
    const mappedPlan: 'free' | 'plus' | 'pro' | 'premium' =
      planId === 'teacher_pro'
        ? 'premium'
        : planId === 'teacher_starter'
        ? 'pro'
        : planId;
    sound.playSuccess();
    activatePlanDirectly(mappedPlan);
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
        { text: tx('500 tagacha istalgan sertifikat testi (SAT/IELTS/CEFR/TOEFL)', 'До 500 любых тестов (SAT/IELTS/CEFR/TOEFL)', 'Up to 500 tests across any certificate'), ok: true },
        { text: tx('200 tagacha Shadowing nutq mashqi (US/UK/AU ovozlar)', 'До 200 фраз Shadowing (голоса US/UK/AU)', 'Up to 200 Shadowing phrases (US/UK/AU voices)'), ok: true },
        { text: tx("5,000 tagacha CEFR A1–C2 & Sertifikat lug'ati", 'До 5,000 слов словаря (CEFR/IELTS/SAT/TOEFL)', 'Up to 5,000 dictionary words (all certificates)'), ok: true },
        { text: tx('Bazaviy Desmos kalkulyatori va 12 ta bepul mini-o‘yin', 'Базовый Desmos и 12 бесплатных мини-игр', 'Basic Desmos & 12 free mini-games'), ok: true },
        { text: tx('500+ dan ortiq testlar (Plus: 1,500 • Pro: 4,000 • Premium: Cheksiz)', 'Более 500 тестов (Plus: 1,500 • Pro: 4,000 • Premium: Безлимит)', 'More than 500 tests (Plus: 1.5k • Pro: 4k • Premium: Full)'), ok: false },
        { text: tx('200+ dan ortiq Shadowing va AI Voice Speaking', 'Более 200 Shadowing и AI Voice Speaking', 'More than 200 Shadowing & AI Voice Speaking'), ok: false },
        { text: tx("20,000–50,000+ to'liq lug'at bazasi", 'Расширенный словарь 20,000–50,000+ слов', 'Expanded 20,000–50,000+ dictionary access'), ok: false },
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
        { text: tx('1,500 tagacha istalgan sertifikat testi (SAT/IELTS/CEFR/TOEFL)', 'До 1,500 любых тестов (SAT/IELTS/CEFR/TOEFL)', 'Up to 1,500 tests across any certificate'), ok: true },
        { text: tx('400 tagacha Shadowing va 400 ta AI Voice Speaking gap', 'До 400 фраз Shadowing и 400 вопросов AI Speaking', 'Up to 400 Shadowing & 400 AI Voice Speaking prompts'), ok: true },
        { text: tx("20,000 tagacha CEFR, IELTS, SAT & TOEFL lug'ati", 'До 20,000 слов словаря (CEFR, IELTS, SAT, TOEFL)', 'Up to 20,000 dictionary words & flashcards'), ok: true },
        { text: tx("Test yakunida har bir savol uchun to'liq yechim", 'Полный разбор каждого вопроса после теста', 'Full step-by-step solutions after every test'), ok: true },
        { text: tx('Desmos k-Slayder va Formulalar varaqasi', 'Desmos k-слайдер и лист формул SAT', 'Desmos k-slider & SAT formula sheet'), ok: true },
        { text: tx('4,000 test & 40,000 lug‘at (Pro tarifida)', '4,000 тестов и 40,000 слов (в тарифе Pro)', '4,000 tests & 40,000 words (Pro tier)'), ok: false },
        { text: tx('700 ta AI Voice Speaking & Shadowing (Pro tarifida)', '700 AI Speaking & Shadowing (в тарифе Pro)', '700 AI Voice Speaking & Shadowing (Pro tier)'), ok: false },
        { text: tx('Cheksiz 6,200+ test, 50,000+ lug‘at (Premium)', 'Безлимит 6,200+ тестов и 50,000+ слов (Premium)', 'Unlimited 6,200+ tests & 50,000+ words (Premium)'), ok: false },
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
      xpPrice: 35000,
      features: [
        { text: tx('4,000 tagacha Bluebook SAT, IELTS, CEFR & TOEFL testi', 'До 4,000 тестов SAT, IELTS, CEFR и TOEFL', 'Up to 4,000 tests across SAT, IELTS, CEFR & TOEFL'), ok: true },
        { text: tx('700 tagacha Akademik Shadowing (UK/US/AU ovozlar)', 'До 700 фраз Shadowing (голоса UK/US/AU)', 'Up to 700 Academic Shadowing phrases (UK/US/AU)'), ok: true },
        { text: tx("40,000 tagacha alohida sertifikat lug'ati & Flashcards", 'До 40,000 слов словаря по сертификатам', 'Up to 40,000 dictionary words across certificates'), ok: true },
        { text: tx('700 tagacha AI Voice Speaking gap & Band 9 tahlil', 'До 700 фраз AI Voice Speaking (анализ на Band 9)', 'Up to 700 AI Voice Speaking prompts (Band 9 audit)'), ok: true },
        { text: tx("14 ta IELTS C1–C2 Akademik Lab modullari", '14 академических модулей IELTS C1–C2', '14 IELTS C1–C2 Academic Skill Labs'), ok: true },
        { text: tx('Cheksiz 6,200+ testlar va 1,060+ Shadowing (Premium)', 'Безлимит: 6,200+ тестов и 1,060+ Shadowing (Premium)', 'Unlimited 6,200+ tests & 1,060+ Shadowing (Premium)'), ok: false },
        { text: tx("50,000+ to'liq lug'at & Ivy League VIP mentorlik (Premium)", 'Полный словарь 50,000+ и VIP-менторство (Premium)', 'Full 50,000+ dictionary & VIP mentoring (Premium)'), ok: false },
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
      xpPrice: 45000,
      features: [
        { text: tx('CHEKSIZ (6,200+ alohida test & 6,250+ savol)', 'БЕЗЛИМИТ (6,200+ тестов и 6,250+ вопросов)', 'UNLIMITED (6,200+ mock tests & 6,250+ questions)'), ok: true },
        { text: tx("CHEKSIZ (1,060+) Shadowing & Limitsiz (1,050+) AI Speaking", 'БЕЗЛИМИТ Shadowing (1,060+) и AI Speaking (1,050+)', 'UNLIMITED Shadowing (1,060+) & AI Speaking (1,050+)'), ok: true },
        { text: tx("TO'LIQ 50,500+ so'zlik Lug'at & Flashcard ekotizimi", 'ПОЛНЫЙ словарь 50,500+ слов по всем сертификатам', 'FULL 50,500+ Dictionary across every certificate'), ok: true },
        { text: tx("Saytdagi BARCHA 20 ta Akademik Lab & Writing tahlili", 'ВСЕ 20 Академ-модулей и полный Writing аудит', 'ALL 20 Academic Labs & Writing audit'), ok: true },
        { text: tx("Ivy League, MIT & KAIST to'liq grant qo'llanmasi & Mentor", 'Полное руководство по грантам Ivy League, MIT и KAIST', 'Ivy League, MIT & KAIST scholarship playbook'), ok: true },
        { text: tx('Haftalik shaxsiy VIP mentor natija auditi', 'Еженедельный аудит прогресса от VIP-ментора', 'Weekly VIP mentor score progress audit'), ok: true },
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
        { text: tx("6,200+ testlar bazasidan uyga vazifa to'plami yaratish", 'Генерация домашних заданий из базы 6,200+', 'Assign homework from the 6,200+ test bank'), ok: true },
        { text: tx('White-Label brending va markaz logotipi', 'Брендинг White-Label и логотип центра', 'White-label school branding'), ok: false },
      ],
    },
    {
      id: 'teacher_pro',
      name: tx("O'quv Markaz Enterprise", 'Учебный центр Enterprise', 'Academy Enterprise'),
      badge: tx("🏫 O'quv Markaz & Maktab", '🏫 Центр и Школа', '🏫 Center & School'),
      tagline: tx('Katta filiallar, jonli sinf musobaqalari va rasmiy brending uchun', 'Для филиалов, живых турниров и официального брендинга', 'Built for academies, schools & live competitions'),
      priceUSD: period === 'monthly' ? 14 : 134,
      priceUZS: period === 'monthly' ? tx("179 000 so'm/oy", '179 000 сум/мес', '$14/mo') : tx("1 720 000 so'm/yil", '1 720 000 сум/год', '$134/yr'),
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
                  {plan.xpPrice !== null && !user?.verified && (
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

      {user?.verified && (
        <form id="pricing-promo" onSubmit={redeemPromo} className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <label htmlFor="promo-code" className="block text-sm font-bold mb-2">Promo-kod</label>
          <div className="flex flex-col sm:flex-row gap-2">
            <input id="promo-code" required maxLength={64} value={promoCode} onChange={(event) => setPromoCode(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700" />
            <button type="submit" disabled={redeeming} className="rounded-lg bg-cyan-400 px-4 py-2 font-bold text-slate-950 disabled:opacity-50">{redeeming ? 'Tekshirilmoqda…' : 'Ishlatish'}</button>
          </div>
          {promoStatus && <p role="status" className="mt-2 text-sm">{promoStatus}</p>}
        </form>
      )}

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
                  <p className="text-xs text-slate-500 dark:text-slate-400">{tx("YU Academy sinov tarifi", 'Пробный тариф YU Academy', 'YU Academy Demo Plan')}</p>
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
                {tx("Sinov rejimi", 'Выберите удобный способ активации:', 'Demo mode')}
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

            </div>
            <p className="text-xs text-center text-slate-500 dark:text-slate-400">
              {tx('Bu sinov rejimi. Pul olinmaydi.', 'Это пробный режим. Оплата не взимается.', 'This is demo mode. No payment is collected.')}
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
