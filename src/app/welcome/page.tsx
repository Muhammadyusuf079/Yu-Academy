'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, BookOpen, ClipboardCheck, Headphones, LockKeyhole, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/lib/theme-provider';
import { useLanguage } from '@/lib/i18n';
import YuLogo from '@/components/YuLogo';
import AuthModal from '@/components/AuthModal';
import PricingSection from '@/components/PricingSection';

export default function WelcomePage() {
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountMode, setAccountMode] = useState<'register' | 'login'>('register');
  const { tx } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <header className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <YuLogo size="sm" showBadge={false} showSubtitle={false} />
        <div className="flex items-center gap-2">
          <button type="button" onClick={toggleTheme} aria-label={tx('Rang rejimini almashtirish', 'Сменить тему', 'Toggle theme')} className="rounded-xl border border-slate-300 p-2 dark:border-slate-700">
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button type="button" onClick={() => { setAccountMode('login'); setAccountOpen(true); }} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-900">
            {tx('Kirish', 'Войти', 'Sign in')}
          </button>
          <button type="button" onClick={() => { setAccountMode('register'); setAccountOpen(true); }} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700">
            {tx('Ro‘yxatdan o‘tish', 'Регистрация', 'Sign up')}
          </button>
        </div>
      </header>
      <main>
        <section className="mx-auto max-w-7xl px-5 pb-14 pt-8 sm:px-8 sm:pt-14">
          <div className="grid overflow-hidden rounded-[2rem] border border-teal-800 bg-[#102a2c] text-white shadow-[0_24px_66px_-36px_#0f766e] lg:grid-cols-[1.13fr_0.87fr]">
            <div className="px-6 py-11 sm:p-12 lg:p-16">
              <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
                {tx('Har bir mashq bilan imtihonga yaqinlashing', 'Приближайтесь к экзамену с каждой тренировкой', 'Get exam-ready, one session at a time')}
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-teal-100/90">
                {tx('SAT, IELTS, CEFR va TOEFL uchun mashq qiling. Testlar, Shadowing va IELTS Hub akkaunt ochgandan keyin ishlaydi.', 'Готовьтесь к SAT, IELTS, CEFR и TOEFL. Тесты, Shadowing и IELTS Hub доступны после регистрации.', 'Practise for SAT, IELTS, CEFR and TOEFL. Tests, Shadowing and IELTS Hub unlock when you create an account.')}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button type="button" onClick={() => { setAccountMode('register'); setAccountOpen(true); }} className="rounded-xl bg-lime-300 px-6 py-3 text-sm font-bold text-slate-950 hover:bg-lime-200">
                  {tx('Akkaunt ochish', 'Создать аккаунт', 'Create an account')}
                </button>
                <button type="button" onClick={() => { setAccountMode('login'); setAccountOpen(true); }} className="rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">
                  {tx('Akkauntim bor — kirish', 'У меня уже есть аккаунт', 'I already have an account')}
                </button>
                <a href="#yu-pricing-section" className="text-sm font-semibold underline decoration-teal-300/60 underline-offset-4">
                  {tx('Tariflarni ko‘rish', 'Смотреть тарифы', 'View plans')}
                </a>
              </div>
            </div>
            <div className="grid content-center border-t border-white/15 bg-white/[0.06] p-6 sm:p-10 lg:border-l lg:border-t-0">
              <ul className="grid gap-3">
                {[
                  { Icon: ClipboardCheck, title: tx('Sinov testlari', 'Пробные тесты', 'Practice tests'), detail: tx('Savollarni ishlang va xatolaringizni ko‘ring.', 'Решайте задания и разбирайте ошибки.', 'Answer questions and review mistakes.') },
                  { Icon: Headphones, title: 'Shadowing', detail: tx('Tinglang va talaffuzni takrorlang.', 'Слушайте и повторяйте произношение.', 'Listen and repeat to practise pronunciation.') },
                  { Icon: BookOpen, title: 'IELTS Hub', detail: tx('IELTS bo‘limlari bo‘yicha mashq qiling.', 'Тренируйте разделы IELTS.', 'Practise each IELTS section.') },
                ].map(({ Icon, title, detail }) => (
                  <li key={title} className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/[0.07] p-4">
                    <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-lime-300" />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{title}</p>
                      <p className="mt-1 text-sm text-teal-100/85">{detail}</p>
                    </div>
                    <LockKeyhole aria-hidden="true" className="h-4 w-4 shrink-0 text-teal-200" />
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <h2 className="mt-9 text-xl font-bold">{tx('Ochiq tayyorgarlik qo‘llanmalari', 'Открытые руководства', 'Public study guides')}</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {['SAT', 'IELTS', 'CEFR', 'TOEFL'].map((exam) => (
              <Link key={exam} href={`/guides/${exam.toLowerCase()}`} className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 font-semibold hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900">
                {exam}
                <ArrowUpRight aria-hidden="true" className="h-4 w-4 text-sky-700 dark:text-sky-300" />
              </Link>
            ))}
          </div>
        </section>
        <PricingSection />
      </main>
      <footer className="mx-auto flex max-w-7xl justify-between gap-3 px-5 py-6 sm:px-8">
        <Link href="/guides" className="text-sm underline">{tx("Tayyorgarlik qo‘llanmalari", "Руководства по подготовке", "Preparation guides")}</Link>
        <Link href="/admin" className="text-sm text-slate-600 hover:underline dark:text-slate-400">
          {tx('Admin paneli', 'Админ-панель', 'Admin panel')}
        </Link>
      </footer>
      <AuthModal isOpen={accountOpen} onClose={() => setAccountOpen(false)} defaultTab={accountMode} />
    </div>
  );
}
