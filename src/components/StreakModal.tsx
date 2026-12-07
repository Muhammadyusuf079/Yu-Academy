'use client';

import React from 'react';
import {
  Flame,
  Zap,
  CheckCircle2,
  Crown,
  Sparkles,
  X,
  Target,
  Trophy,
} from 'lucide-react';
import { useGamification } from '@/lib/xp-store';
import { useLanguage } from '@/lib/i18n';
import { sound } from '@/lib/sound';

interface StreakModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPricing?: () => void;
}

export default function StreakModal({ isOpen, onClose, onOpenPricing }: StreakModalProps) {
  const { tx } = useLanguage();
  const {
    xp,
    streak,
    activePlan,
    quota,
    testsUsedCount,
    shadowingUsedCount,
    completedToday,
    completeDailyTask,
    claimPlanWithXP,
  } = useGamification();

  if (!isOpen) return null;

  const handleClaim = (planId: 'plus' | 'pro' | 'premium', cost: number) => {
    sound.playClick();
    const success = claimPlanWithXP(planId, cost);
    if (!success) {
      alert(
        tx(
          `Kechirasiz, sizda ushbu tarif uchun yetarli XP mavjud emas. Kerakli: ${cost.toLocaleString()} XP, sizda: ${xp.toLocaleString()} XP. Kunlik vazifalarni bajarib XP to'plang!`,
          `Недостаточно XP для активации тарифа. Нужно: ${cost.toLocaleString()} XP, у вас: ${xp.toLocaleString()} XP.`,
          `Insufficient XP to activate this tier. Required: ${cost.toLocaleString()} XP, available: ${xp.toLocaleString()} XP.`
        )
      );
    } else {
      alert(
        tx(
          `Tabriklaymiz! Siz ${planId.toUpperCase()} tarifini muvaffaqiyatli ${cost.toLocaleString()} XP ga faollashtirdingiz! 🎉`,
          `Поздравляем! Вы активировали тариф ${planId.toUpperCase()} за ${cost.toLocaleString()} XP! 🎉`,
          `Congratulations! You activated the ${planId.toUpperCase()} plan for ${cost.toLocaleString()} XP! 🎉`
        )
      );
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
        
        {/* Close Button */}
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Stats */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-wider mb-3">
            <Trophy className="w-4 h-4" /> {tx('YU Gamifikatsiya & Mukofotlar Markazi', 'Центр геймификации и наград YU', 'YU Gamification & Rewards Hub')}
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            {tx("Faol O'qish Seriyasi & Ballaringiz", 'Активная серия и накопленные XP', 'Active Study Streak & XP Balance')}
          </h2>
        </div>

        {/* Big Cards: Streak + XP */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-slate-900 border border-amber-500/30 text-center relative overflow-hidden">
            <Flame className="w-8 h-8 text-amber-400 mx-auto mb-2" />
            <span className="text-3xl sm:text-4xl font-black text-white font-mono block">
              {streak} {tx('Kun', 'Дн.', 'Days')}
            </span>
            <span className="text-xs text-amber-300 font-medium block">{tx('Uzluksiz Streak', 'Непрерывная серия', 'Current Streak')}</span>
            <span className="text-[10px] text-slate-400 block mt-1">
              {tx('Har kuni kirganda +1 🔥 • 3 kun kirmasangiz 0 ga tushadi', 'Каждый день +1 🔥 • 3 дня пропуска = сброс на 0', '+1 🔥 daily • resets to 0 after 3 missed days')}
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-500/10 via-sky-500/5 to-slate-900 border border-cyan-500/30 text-center relative overflow-hidden">
            <Zap className="w-8 h-8 text-cyan-400 mx-auto mb-2" />
            <span className="text-3xl sm:text-4xl font-black text-white font-mono block">
              {xp.toLocaleString()} XP
            </span>
            <span className="text-xs text-cyan-300 font-medium">{tx("Jamg'arilgan Energiya", 'Накопленная энергия', 'Saved Energy XP')}</span>
          </div>
        </div>

        {/* Current Active Plan Badge + Usage Quotas */}
        <div className="mb-6 p-4 rounded-2xl bg-slate-800/60 border border-slate-700 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Crown className="w-5 h-5 text-amber-400" />
              <div>
                <span className="text-xs text-slate-400 block">{tx('Joriy Tarifingiz:', 'Ваш текущий тариф:', 'Current Active Plan:')}</span>
                <span className="text-sm font-bold text-white uppercase tracking-wider">
                  {activePlan === 'free' ? tx("Oddiy Bepul Tarif", 'Базовый бесплатный', 'Starter Free Plan') : `${activePlan.toUpperCase()} ${tx('Tarifi', 'Тариф', 'Plan')}`}
                </span>
              </div>
            </div>
            {onOpenPricing && (
              <button
                onClick={() => {
                  sound.playClick();
                  onClose();
                  onOpenPricing();
                }}
                className="text-xs font-bold text-cyan-400 hover:text-cyan-300 underline"
              >
                {tx("Tariflarni ko'rish →", 'Смотреть тарифы →', 'View Plans →')}
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-700/70 text-[11px] font-mono">
            <div className="p-2 rounded-xl bg-slate-900/70 text-center">
              <span className="text-slate-400 block">{tx('Testlar', 'Тесты', 'Tests')}</span>
              <strong className="text-cyan-400">{testsUsedCount} / {Number.isFinite(quota.maxTests) ? quota.maxTests.toLocaleString() : '∞'}</strong>
            </div>
            <div className="p-2 rounded-xl bg-slate-900/70 text-center">
              <span className="text-slate-400 block">Shadowing</span>
              <strong className="text-indigo-400">{shadowingUsedCount} / {Number.isFinite(quota.maxShadowing) ? quota.maxShadowing.toLocaleString() : '∞'}</strong>
            </div>
            <div className="p-2 rounded-xl bg-slate-900/70 text-center">
              <span className="text-slate-400 block">{tx("Lug'at", 'Словарь', 'Words')}</span>
              <strong className="text-emerald-400">{Number.isFinite(quota.maxWords) ? quota.maxWords.toLocaleString() : '50,500+'}</strong>
            </div>
          </div>
        </div>

        {/* Daily Goals Section (Balanced Lower XP Rewards) */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
              <Target className="w-4 h-4 text-cyan-400" />
              {tx('Kunlik Rejalar & XP Ishlash:', 'Ежедневные задания и XP:', 'Daily Study Quests & XP:')}
            </h3>
            <span className="text-xs text-slate-400">{tx('Har kuni yangilanadi', 'Обновляется ежедневно', 'Resets daily')}</span>
          </div>

          <div className="space-y-3">
            {/* Light Plan */}
            <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/80 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span className="text-sm font-bold text-white">{tx('Yengil Reja (15 daqiqa)', 'Лёгкий план (15 мин)', 'Light Plan (15 min)')}</span>
                </div>
                <p className="text-xs text-slate-400">{tx("5 ta test savoli yoki 10 ta yangi akademik so'z yodlash", '5 тестовых вопросов или 10 новых академических слов', '5 practice questions or 10 academic dictionary words')}</p>
              </div>
              <button
                onClick={() => completeDailyTask('light')}
                disabled={completedToday.light}
                className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                  completedToday.light
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 cursor-default'
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20'
                }`}
              >
                {completedToday.light ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> {tx('Bajarildi', 'Выполнено', 'Done')}
                  </>
                ) : (
                  tx('+40 XP Olish', '+40 XP', 'Claim +40 XP')
                )}
              </button>
            </div>

            {/* Medium Plan */}
            <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/80 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="text-sm font-bold text-white">{tx("O'rtacha Reja (30 daqiqa)", 'Средний план (30 мин)', 'Moderate Plan (30 min)')}</span>
                </div>
                <p className="text-xs text-slate-400">{tx('1 ta SAT Math moduli yoki IELTS Reading matni', '1 модуль SAT Math или текст IELTS Reading', '1 complete SAT Math module or IELTS Reading passage')}</p>
              </div>
              <button
                onClick={() => completeDailyTask('medium')}
                disabled={completedToday.medium}
                className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                  completedToday.medium
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 cursor-default'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md shadow-amber-500/20'
                }`}
              >
                {completedToday.medium ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> {tx('Bajarildi', 'Выполнено', 'Done')}
                  </>
                ) : (
                  tx('+75 XP Olish', '+75 XP', 'Claim +75 XP')
                )}
              </button>
            </div>

            {/* Hard / Intensive Plan */}
            <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/80 flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
                  <span className="text-sm font-bold text-white">{tx('Intensiv Reja (45 daqiqa)', 'Интенсивный план (45 мин)', 'Intensive Plan (45 min)')}</span>
                </div>
                <p className="text-xs text-slate-400">{tx('54 talik Mock Testni yakunlash va xatolar tahlili', 'Завершение 54-вопросного Mock-теста и разбор ошибок', 'Complete a 54-question Mock Test & review errors')}</p>
              </div>
              <button
                onClick={() => completeDailyTask('hard')}
                disabled={completedToday.hard}
                className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all flex items-center gap-1.5 ${
                  completedToday.hard
                    ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30 cursor-default'
                    : 'bg-purple-500 hover:bg-purple-400 text-slate-950 shadow-md shadow-purple-500/20'
                }`}
              >
                {completedToday.hard ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" /> {tx('Bajarildi', 'Выполнено', 'Done')}
                  </>
                ) : (
                  tx('+110 XP Olish', '+110 XP', 'Claim +110 XP')
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Spend XP on Tariffs Section */}
        <div className="pt-6 border-t border-slate-800">
          <h3 className="text-sm font-extrabold text-white uppercase tracking-wider mb-3 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            {tx('Tariflarni XP Orqali Faollashtirish:', 'Активация тарифов за XP:', 'Unlock Plans with XP:')}
          </h3>
          <p className="text-xs text-slate-400 mb-4">
            {tx(
              "Pul to'lamasdan, platformada dars qilib to'plagan XP ballaringiz bilan tariflarni ochishingiz mumkin:",
              'Открывайте тарифы бесплатно за баллы XP, заработанные на занятиях:',
              'Unlock higher quotas and features using XP earned through study:'
            )}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Plus */}
            <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-[#8FB0C3] block">Plus {tx('Tarifi', 'Тариф', 'Plan')}</span>
                <span className="text-lg font-black text-white font-mono my-1 block">15,000 XP</span>
                <p className="text-[11px] text-slate-400 mb-3">
                  {tx("1,500 ta test • 400 ta Shadowing • 20,000 ta so'z", '1,500 тестов • 400 Shadowing • 20,000 слов', '1,500 tests • 400 Shadowing • 20,000 words')}
                </p>
              </div>
              <button
                onClick={() => handleClaim('plus', 15000)}
                disabled={xp < 15000 || activePlan === 'plus'}
                className="w-full py-2 rounded-lg text-xs font-bold bg-[#6F90A2] text-slate-950 hover:bg-[#8FB0C3] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                {activePlan === 'plus' ? tx('Faol', 'Активен', 'Active') : tx('15,000 XP ga Olish', 'Взять за 15,000 XP', 'Unlock 15,000 XP')}
              </button>
            </div>

            {/* Pro */}
            <div className="p-4 rounded-xl bg-slate-800/80 border border-[#6F90A2]/60 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-[#6F90A2] text-slate-950 text-[9px] font-extrabold px-2 py-0.5 rounded-bl">
                {tx('Tavsiya', 'Хит', 'Popular')}
              </div>
              <div>
                <span className="text-xs font-bold text-sky-300 block">Pro {tx('Tarifi', 'Тариф', 'Plan')}</span>
                <span className="text-lg font-black text-white font-mono my-1 block">35,000 XP</span>
                <p className="text-[11px] text-slate-400 mb-3">
                  {tx("4,000 ta test • 700 ta Shadowing • 40,000 ta so'z", '4,000 тестов • 700 Shadowing • 40,000 слов', '4,000 tests • 700 Shadowing • 40,000 words')}
                </p>
              </div>
              <button
                onClick={() => handleClaim('pro', 35000)}
                disabled={xp < 35000 || activePlan === 'pro'}
                className="w-full py-2 rounded-lg text-xs font-bold bg-sky-400 text-slate-950 hover:bg-sky-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                {activePlan === 'pro' ? tx('Faol', 'Активен', 'Active') : tx('35,000 XP ga Olish', 'Взять за 35,000 XP', 'Unlock 35,000 XP')}
              </button>
            </div>

            {/* Premium */}
            <div className="p-4 rounded-xl bg-slate-800/80 border border-amber-500/40 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-amber-400 block">Premium VIP</span>
                <span className="text-lg font-black text-white font-mono my-1 block">45,000 XP</span>
                <p className="text-[11px] text-slate-400 mb-3">
                  {tx('CHEKSIZ (6,200+ test, 1,060+ Shadowing, 50k+ lug‘at, Full)', 'БЕЗЛИМИТ: 6,200+ тестов, 1,060+ Shadowing, 50k+ слов', 'UNLIMITED 6,200+ tests, 1,060+ Shadowing, 50k+ words')}
                </p>
              </div>
              <button
                onClick={() => handleClaim('premium', 45000)}
                disabled={xp < 45000 || activePlan === 'premium'}
                className="w-full py-2 rounded-lg text-xs font-bold bg-amber-400 text-slate-950 hover:bg-amber-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                {activePlan === 'premium' ? tx('Faol', 'Активен', 'Active') : tx('45,000 XP ga Olish', 'Взять за 45,000 XP', 'Unlock 45,000 XP')}
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
