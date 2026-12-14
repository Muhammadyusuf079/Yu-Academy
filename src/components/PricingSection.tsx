'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ArrowRight, Ticket, X, Zap } from 'lucide-react';
import { sound } from '@/lib/sound';
import { applyServerUserOverride, claimPlanWithXP, useGamification } from '@/lib/xp-store';
import { useAuth } from '@/lib/auth-store';
import { useLanguage } from '@/lib/i18n';
import AuthModal from '@/components/AuthModal';
import { isXpPlan, PLAN_XP_COST, type XpPlan } from '@/lib/plan-xp';

interface CheckoutPlan {
  id: string;
  name: string;
  priceUSD: number;
  priceUZS: string;
  periodLabel: string;
  features: { text: string }[];
}

export default function PricingSection() {
  const { lang, tx } = useLanguage();
  const { user } = useAuth();
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [period, setPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<CheckoutPlan | null>(null);
  const checkout = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (selectedPlan && checkout.current && !checkout.current.open) checkout.current.showModal();
  }, [selectedPlan]);

  function openAccount() {
    checkout.current?.close();
    setAuthModalOpen(true);
  }
  const [promoCode, setPromoCode] = useState('');
  const [promoStatus, setPromoStatus] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [claiming, setClaiming] = useState<XpPlan | null>(null);
  const [xpStatus, setXpStatus] = useState<{ plan: XpPlan; message: string; ok: boolean } | null>(null);
  const formatXP = (value: number) => String(value).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : '\u00a0');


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
      applyServerUserOverride(result.user);
      setPromoCode('');
      setPromoStatus(result.rewardDescription);
    } catch {
      setPromoStatus('Serverga ulanib bo‘lmadi. Qayta urinib ko‘ring.');
    } finally {
      setRedeeming(false);
    }
  }

  const { activePlan, xp } = useGamification();

  async function claimWithXp(plan: XpPlan) {
    if (!user?.verified) {
      openAccount();
      return;
    }
    setClaiming(plan);
    setXpStatus(null);
    const result = await claimPlanWithXP(plan);
    setClaiming(null);
    if (!result.ok) {
      if (result.status === 401) openAccount();
      const needed = result.cost != null && result.balance != null ? result.cost - result.balance : null;
      const message = needed !== null
        ? tx(`Yana ${formatXP(needed)} XP kerak.`, `Нужно ещё ${formatXP(needed)} XP.`, `You need ${formatXP(needed)} more XP.`)
        : result.error || tx('Tarifni faollashtirib bo‘lmadi.', 'Не удалось активировать тариф.', 'Could not activate plan.');
      setXpStatus({ plan, message, ok: false });
      return;
    }
    setXpStatus({ plan, message: tx('Tarif faollashtirildi.', 'Тариф активирован.', 'Plan activated.'), ok: true });
  }

  function handleSelectPlan(plan: CheckoutPlan) {
    sound.playClick();
    if (plan.id === 'free') {
      if (user?.verified) window.location.assign('/tests');
      else openAccount();
      return;
    }

    setPromoCode('');
    setPromoStatus('');
    setXpStatus(null);
    setSelectedPlan(plan);
  }

  const studentPlans = [
    {
      id: 'free' as const,
      name: tx('Starter Bepul', 'Стартовый Бесплатный', 'Starter Free'),
      tagline: tx("Platforma imkoniyatlarini boshlang'ich darajada sinash uchun", 'Для знакомства с возможностями платформы', 'Explore core SAT & IELTS features for free'),
      priceUSD: 0,
      priceUZS: tx("0 so'm (Doimiy Bepul)", '0 сум (Всегда бесплатно)', '$0 (Forever Free)'),
      periodLabel: period === 'monthly' ? tx('/oy', '/мес', '/mo') : tx('/yil', '/год', '/yr'),
      featured: false,
      features: [
        { text: tx('500 tagacha istalgan sertifikat testi (SAT/IELTS/CEFR/TOEFL)', 'До 500 любых тестов (SAT/IELTS/CEFR/TOEFL)', 'Up to 500 tests across any certificate') },
        { text: tx('200 tagacha Shadowing nutq mashqi (US/UK/AU ovozlar)', 'До 200 фраз Shadowing (голоса US/UK/AU)', 'Up to 200 Shadowing phrases (US/UK/AU voices)') },
        { text: tx("5,000 tagacha CEFR A1–C2 & Sertifikat lug'ati", 'До 5,000 слов словаря (CEFR/IELTS/SAT/TOEFL)', 'Up to 5,000 dictionary words (all certificates)') },
        { text: tx('Bazaviy Desmos kalkulyatori va 12 ta bepul mini-o‘yin', 'Базовый Desmos и 12 бесплатных мини-игр', 'Basic Desmos & 12 free mini-games') },
      ],
    },
    {
      id: 'plus' as const,
      name: tx('Plus Tezkor', 'Plus Быстрый', 'Plus Accelerator'),
      tagline: tx("Qiyin testlar va batafsil yechimlar bilan tez o'sish uchun", 'Для быстрого роста со сложными тестами и разборами', 'Rapid score growth with hard mocks & detailed solutions'),
      priceUSD: period === 'monthly' ? 3 : 29,
      priceUZS: period === 'monthly' ? tx("38 000 so'm/oy", '38 000 сум/мес', '$3/mo') : tx("365 000 so'm/yil", '365 000 сум/год', '$29/yr'),
      periodLabel: period === 'monthly' ? tx('/oy', '/мес', '/mo') : tx('/yil', '/год', '/yr'),
      featured: false,
      features: [
        { text: tx('1,500 tagacha istalgan sertifikat testi (SAT/IELTS/CEFR/TOEFL)', 'До 1,500 любых тестов (SAT/IELTS/CEFR/TOEFL)', 'Up to 1,500 tests across any certificate') },
        { text: tx('400 tagacha Shadowing va 400 ta AI Voice Speaking gap', 'До 400 фраз Shadowing и 400 вопросов AI Speaking', 'Up to 400 Shadowing & 400 AI Voice Speaking prompts') },
        { text: tx("20,000 tagacha CEFR, IELTS, SAT & TOEFL lug'ati", 'До 20,000 слов словаря (CEFR, IELTS, SAT, TOEFL)', 'Up to 20,000 dictionary words & flashcards') },
        { text: tx("Test yakunida har bir savol uchun to'liq yechim", 'Полный разбор каждого вопроса после теста', 'Full step-by-step solutions after every test') },
        { text: tx('Desmos k-Slayder va Formulalar varaqasi', 'Desmos k-слайдер и лист формул SAT', 'Desmos k-slider & SAT formula sheet') },
      ],
    },
    {
      id: 'pro' as const,
      name: 'Pro Master',
      tagline: tx("To'liq imtihon simulyatori, AI Speaking va barcha o'yinlar", 'Полный симулятор, AI Speaking и все 17 игр', 'Full simulator, AI Speaking & all 17 arena games'),
      priceUSD: period === 'monthly' ? 7 : 67,
      priceUZS: period === 'monthly' ? tx("89 000 so'm/oy", '89 000 сум/мес', '$7/mo') : tx("850 000 so'm/yil", '850 000 сум/год', '$67/yr'),
      periodLabel: period === 'monthly' ? tx('/oy', '/мес', '/mo') : tx('/yil', '/год', '/yr'),
      featured: true,
      features: [
        { text: tx('4,000 tagacha Bluebook SAT, IELTS, CEFR & TOEFL testi', 'До 4,000 тестов SAT, IELTS, CEFR и TOEFL', 'Up to 4,000 tests across SAT, IELTS, CEFR & TOEFL') },
        { text: tx('700 tagacha Akademik Shadowing (UK/US/AU ovozlar)', 'До 700 фраз Shadowing (голоса UK/US/AU)', 'Up to 700 Academic Shadowing phrases (UK/US/AU)') },
        { text: tx("40,000 tagacha alohida sertifikat lug'ati & Flashcards", 'До 40,000 слов словаря по сертификатам', 'Up to 40,000 dictionary words across certificates') },
        { text: tx('700 tagacha AI Voice Speaking gap & Band 9 tahlil', 'До 700 фраз AI Voice Speaking (анализ на Band 9)', 'Up to 700 AI Voice Speaking prompts (Band 9 audit)') },
        { text: tx("14 ta IELTS C1–C2 Akademik Lab modullari", '14 академических модулей IELTS C1–C2', '14 IELTS C1–C2 Academic Skill Labs') },
      ],
    },
    {
      id: 'premium' as const,
      name: 'Premium VIP',
      tagline: tx('Barcha mashqlar va grant qo‘llanmalari', 'Все тренировки и материалы о грантах', 'All practice materials and scholarship guides'),
      priceUSD: period === 'monthly' ? 9 : 86,
      priceUZS: period === 'monthly' ? tx("115 000 so'm/oy", '115 000 сум/мес', '$9/mo') : tx("1 090 000 so'm/yil", '1 090 000 сум/год', '$86/yr'),
      periodLabel: period === 'monthly' ? tx('/oy', '/мес', '/mo') : tx('/yil', '/год', '/yr'),
      featured: false,
      features: [
        { text: tx('CHEKSIZ (6,200+ alohida test & 6,250+ savol)', 'БЕЗЛИМИТ (6,200+ тестов и 6,250+ вопросов)', 'UNLIMITED (6,200+ mock tests & 6,250+ questions)') },
        { text: tx("CHEKSIZ (1,060+) Shadowing & Limitsiz (1,050+) AI Speaking", 'БЕЗЛИМИТ Shadowing (1,060+) и AI Speaking (1,050+)', 'UNLIMITED Shadowing (1,060+) & AI Speaking (1,050+)') },
        { text: tx("TO'LIQ 50,500+ so'zlik Lug'at & Flashcard ekotizimi", 'ПОЛНЫЙ словарь 50,500+ слов по всем сертификатам', 'FULL 50,500+ Dictionary across every certificate') },
        { text: tx("Saytdagi BARCHA 20 ta Akademik Lab & Writing tahlili", 'ВСЕ 20 Академ-модулей и полный Writing аудит', 'ALL 20 Academic Labs & Writing audit') },
        { text: tx("Ivy League, MIT & KAIST to'liq grant qo'llanmasi", 'Полное руководство по грантам Ivy League, MIT и KAIST', 'Ivy League, MIT & KAIST scholarship playbook') },
      ],
    },
  ];

  const teacherPlans = [
    {
      id: 'teacher_starter',
      name: tx('Individual Repetitor', 'Частный репетитор', 'Private Tutor'),
      tagline: tx('Shaxsiy guruhlar bilan ishlovchi repetitor ustozlar uchun', 'Для репетиторов, работающих с мини-группами', 'Built for private tutors managing student cohorts'),
      priceUSD: period === 'monthly' ? 5 : 48,
      priceUZS: period === 'monthly' ? tx("64 000 so'm/oy", '64 000 сум/мес', '$5/mo') : tx("615 000 so'm/yil", '615 000 сум/год', '$48/yr'),
      periodLabel: period === 'monthly' ? tx('/oy', '/мес', '/mo') : tx('/yil', '/год', '/yr'),
      featured: false,
      features: [
        { text: tx("15 nafargacha o'quvchi va 2 ta guruh boshqaruvi", 'До 15 учеников и управление 2 группами', 'Up to 15 students & 2 cohorts') },
        { text: tx('Ustoz Test Studiyasida mualliflik SAT/IELTS testlari tuzish', 'Создание авторских тестов SAT/IELTS', 'Author custom SAT & IELTS tests in Teacher Studio') },
        { text: tx("Har bir o'quvchining xatolar statistikasi", 'Статистика ошибок по каждому ученику', 'Per-student mistake diagnostics') },
        { text: tx("6,200+ testlar bazasidan uyga vazifa to'plami yaratish", 'Генерация домашних заданий из базы 6,200+', 'Assign homework from the 6,200+ test bank') },
      ],
    },
    {
      id: 'teacher_pro',
      name: tx("O'quv Markaz Enterprise", 'Учебный центр Enterprise', 'Academy Enterprise'),
      tagline: tx('Katta filiallar, jonli sinf musobaqalari va rasmiy brending uchun', 'Для филиалов, живых турниров и официального брендинга', 'Built for academies, schools & live competitions'),
      priceUSD: period === 'monthly' ? 14 : 134,
      priceUZS: period === 'monthly' ? tx("179 000 so'm/oy", '179 000 сум/мес', '$14/mo') : tx("1 720 000 so'm/yil", '1 720 000 сум/год', '$134/yr'),
      periodLabel: period === 'monthly' ? tx('/oy', '/мес', '/mo') : tx('/yil', '/год', '/yr'),
      featured: true,
      features: [
        { text: tx("Cheksiz guruhlar va 250+ faol o'quvchilar kabineti", 'Безлимитные группы и до 250+ активных учеников', 'Unlimited cohorts & 250+ student seats') },
        { text: tx('Oylik avtomatik Diagnostic Mock imtihon va reyting jadvali', 'Ежемесячные диагностические Mock-тесты и рейтинг', 'Monthly diagnostic mocks & cohort leaderboard') },
      ],
    },
  ];

  return (
    <section id="yu-pricing-section" className="w-full border-y border-slate-200 bg-gradient-to-b from-sky-50/80 to-slate-50 py-14 text-slate-950 dark:border-slate-800 dark:from-slate-950 dark:to-slate-950 dark:text-white sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {tx('Yu Academy tariflari', 'Тарифы Yu Academy', 'Yu Academy plans')}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {tx('Imkoniyatlarni solishtiring. Pulli tarifni XP, promo-kod yoki admin orqali faollashtiring.', 'Сравните возможности. Активируйте платный тариф через XP, промокод или администратора.', 'Compare features. Activate paid plans with XP, a promo code or through an administrator.')}
          </p>
        </div>

        <div className="mb-7 flex flex-wrap gap-3">
          <div className="flex flex-wrap rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900" role="group" aria-label={tx('Tarif turi', 'Тип тарифа', 'Plan type')}>
            {(['student', 'teacher'] as const).map((value) => (
              <button key={value} type="button" aria-pressed={role === value} onClick={() => setRole(value)}
                className="rounded-lg px-3 py-2 text-sm font-semibold aria-pressed:bg-slate-900 aria-pressed:text-white dark:aria-pressed:bg-slate-100 dark:aria-pressed:text-slate-950">
                {value === 'student' ? tx('O‘quvchilar', 'Ученики', 'Students') : tx('Ustozlar', 'Преподаватели', 'Teachers')}
              </button>
            ))}
          </div>
          <div className="flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900" role="group" aria-label={tx('Obuna muddati', 'Период подписки', 'Billing period')}>
            {(['monthly', 'yearly'] as const).map((value) => (
              <button key={value} type="button" aria-pressed={period === value} onClick={() => setPeriod(value)}
                className="rounded-lg px-3 py-2 text-sm font-semibold aria-pressed:bg-slate-900 aria-pressed:text-white dark:aria-pressed:bg-slate-100 dark:aria-pressed:text-slate-950">
                {value === 'monthly' ? tx('Oylik', 'Месяц', 'Monthly') : tx('Yillik', 'Год', 'Annual')}
              </button>
            ))}
          </div>
        </div>

        {user?.verified && (
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-950 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
            <Zap aria-hidden="true" className="h-4 w-4" />
            {tx('XP hisobingiz', 'Ваш баланс', 'Your balance')}
            <span className="tabular-nums">{formatXP(xp)} XP</span>
          </p>
        )}

        <div key={role} className={`grid grid-cols-1 gap-4 md:grid-cols-2 ${role === 'student' ? 'xl:grid-cols-4' : 'max-w-3xl'}`}>
          {(role === 'student' ? studentPlans : teacherPlans).map((plan, index) => {
            const isCurrent = Boolean(user?.verified && activePlan === plan.id);
            const isFree = plan.id === 'free';
            const xpPlan = isXpPlan(plan.id) ? plan.id : null;

            return (
              <article
                key={plan.id}
                style={{ animationDelay: `${index * 45}ms` }}
                className={`yu-plan-card row-span-4 grid min-w-0 grid-rows-subgrid gap-0 rounded-2xl border px-5 py-5 sm:px-6 ${plan.featured
                  ? 'border-sky-400 bg-gradient-to-b from-sky-100/70 to-white shadow-sm dark:border-sky-500/70 dark:from-sky-950/70 dark:to-slate-900'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}
              >
                <div className="pb-5">
                  <div className="min-h-6 text-xs font-semibold text-sky-800 dark:text-sky-300">
                    {isCurrent ? tx('Joriy tarif', 'Текущий тариф', 'Current plan') : plan.featured ? tx('Tavsiya etiladi', 'Рекомендуем', 'Recommended') : null}
                  </div>
                  <h3 className="text-xl font-bold tracking-tight">{plan.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{plan.tagline}</p>
                </div>

                <div className="border-b border-slate-200 pb-5 dark:border-slate-700">
                  <p key={plan.priceUSD} className="pricing-price flex items-baseline gap-1">
                    <span className="text-4xl font-bold tracking-tight tabular-nums">${plan.priceUSD}</span>
                    {!isFree && <span className="text-sm text-slate-600 dark:text-slate-400">{plan.periodLabel}</span>}
                  </p>
                  {lang !== 'en' && <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-300">{plan.priceUZS}</p>}
                </div>

                <ul className="space-y-3 py-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {plan.features.map(({ text }) => (
                    <li key={text} className="flex items-start gap-2.5">
                      <Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-col gap-2.5">
                  {isCurrent ? (
                    <div className="rounded-xl bg-emerald-50 px-4 py-3 text-center text-sm font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                      {tx('Faol tarif', 'Активный тариф', 'Active plan')}
                    </div>
                  ) : (
                    <button type="button" onClick={() => handleSelectPlan(plan)} aria-label={`${plan.name} · ${tx('Tanlash', 'Выбрать', 'Select')}`}
                      className={`pricing-action group flex w-full items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition-colors ${plan.featured
                        ? 'border-slate-950 bg-slate-950 text-white hover:bg-slate-800 dark:border-sky-300 dark:bg-sky-300 dark:text-slate-950 dark:hover:bg-sky-200'
                        : 'border-slate-300 bg-white hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800'}`}>
                      {isFree ? tx('Bepul boshlash', 'Начать бесплатно', 'Start free') : tx('Tarifni tanlash', 'Выбрать тариф', 'Select plan')}
                      <ArrowRight aria-hidden="true" className="h-4 w-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                    </button>
                  )}
                  {xpPlan && !isCurrent && (
                    <button
                      type="button"
                      onClick={() => void claimWithXp(xpPlan)}
                      disabled={claiming !== null}
                      className="pricing-action flex w-full items-center justify-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm font-semibold text-amber-950 hover:bg-amber-100 disabled:opacity-60 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200 dark:hover:bg-amber-500/20"
                    >
                      <Zap aria-hidden="true" className="h-4 w-4 shrink-0" />
                      {claiming === xpPlan
                        ? tx('Tekshirilmoqda…', 'Проверяем…', 'Checking…')
                        : `${formatXP(PLAN_XP_COST[xpPlan])} XP · ${tx('Faollashtirish', 'Активировать', 'Activate')}`}
                    </button>
                  )}
                  {xpStatus?.plan === plan.id && (
                    <p role="status" className={`text-xs font-medium ${xpStatus.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'}`}>
                      {xpStatus.message}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {selectedPlan && (
        <dialog
          ref={checkout}
          onClose={() => setSelectedPlan(null)}
          aria-labelledby="yu-checkout-heading"
          className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-0 text-slate-950 shadow-2xl backdrop:bg-slate-950/55 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
        >
          <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800 sm:px-7">
            <h3 id="yu-checkout-heading" className="text-lg font-bold">
              {tx('Tarifni faollashtirish', 'Активация тарифа', 'Activate a plan')}
            </h3>
            <button type="button" aria-label={tx('Yopish', 'Закрыть', 'Close')} onClick={() => checkout.current?.close()} className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800">
              <X aria-hidden="true" className="h-5 w-5" />
            </button>
          </header>

          <div className="grid gap-5 p-5 sm:p-7 md:grid-cols-[1fr_1fr]">
            <div className="space-y-4">
              <h4 className="font-bold">{tx('Faollashtirish usuli', 'Способ активации', 'Activation method')}</h4>
              {isXpPlan(selectedPlan.id) && (() => {
                const plan = selectedPlan.id;
                return (
                  <button type="button" disabled={claiming !== null || activePlan === plan && Boolean(user?.verified)} onClick={() => void claimWithXp(plan)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 font-semibold text-amber-950 hover:bg-amber-100 disabled:opacity-50 dark:border-amber-600 dark:bg-amber-950/40 dark:text-amber-200">
                    <Zap aria-hidden="true" className="h-4 w-4" />
                    {claiming === plan ? tx('Tekshirilmoqda…', 'Проверяем…', 'Checking…') : `${formatXP(PLAN_XP_COST[plan])} XP`}
                  </button>
                );
              })()}
              {xpStatus?.plan === selectedPlan.id && <p role="status" className="text-sm">{xpStatus.message}</p>}
              {user?.verified ? (
                <form onSubmit={redeemPromo} className="space-y-2 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
                  <label htmlFor="promo-code" className="flex items-center gap-2 text-sm font-bold">
                    <Ticket aria-hidden="true" className="h-4 w-4" /> {tx('Promo-kod', 'Промокод', 'Promo code')}
                  </label>
                  <input id="promo-code" required maxLength={64} value={promoCode} onChange={(event) => setPromoCode(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 dark:border-slate-700" />
                  <button type="submit" disabled={redeeming} className="rounded-lg bg-sky-300 px-4 py-2 text-sm font-bold text-slate-950 disabled:opacity-50">
                    {redeeming ? tx('Tekshirilmoqda…', 'Проверяем…', 'Checking…') : tx('Kodni ishlatish', 'Применить код', 'Apply code')}
                  </button>
                  {promoStatus && <p role="status" className="text-sm">{promoStatus}</p>}
                </form>
              ) : (
                <button type="button" onClick={openAccount} className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm font-bold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800">
                  {tx('Kirish yoki akkaunt ochish', 'Войти или создать аккаунт', 'Sign in or create an account')}
                </button>
              )}
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {tx('Karta orqali to‘lov hozircha ulanmagan.', 'Оплата картой пока недоступна.', 'Card payments are currently unavailable.')}
              </p>
            </div>
            <aside className="row-start-1 rounded-2xl bg-sky-50 p-5 dark:bg-slate-800 md:col-start-2">
              <h4 className="text-xl font-bold">{selectedPlan.name}</h4>
              <p className="mt-2 text-3xl font-bold">${selectedPlan.priceUSD} <span className="text-sm font-normal">{selectedPlan.periodLabel}</span></p>
              {lang !== 'en' && <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{selectedPlan.priceUZS}</p>}
              <ul className="mt-4 space-y-2 border-t border-sky-200 pt-4 text-sm dark:border-slate-700">
                {selectedPlan.features.map(({ text }) => (
                  <li key={text} className="flex gap-2"><Check aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />{text}</li>
                ))}
              </ul>
            </aside>
          </div>
        </dialog>
      )}

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        defaultTab="register"
      />
    </section>
  );
}
