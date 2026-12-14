'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/lib/theme-provider';
import { useLanguage } from '@/lib/i18n';
import { YuBookEmblem } from '@/components/YuLogo';
import AuthModal from '@/components/AuthModal';
import PricingSection from '@/components/PricingSection';

export default function WelcomePage() {
  const [accountOpen, setAccountOpen] = useState(false);
  const { tx } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <header className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <div className="flex items-center gap-2.5 font-bold">
          <YuBookEmblem className="h-8 w-8" />
          <span>Yu Academy</span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={toggleTheme} aria-label={tx('Rang rejimini almashtirish', 'Сменить тему', 'Toggle theme')} className="rounded-xl border border-slate-300 p-2 dark:border-slate-700">
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button type="button" onClick={() => setAccountOpen(true)} className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-900">
            {tx('Ro‘yxatdan o‘tish', 'Регистрация', 'Sign up')}
          </button>
        </div>
      </header>
      <main>
        <section className="mx-auto max-w-5xl px-5 py-16 sm:py-24">
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-6xl">
            {tx('Imtihonga Yu Academy bilan tayyorlaning', 'Готовьтесь к экзаменам с Yu Academy', 'Prepare for your exams with Yu Academy')}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {tx('SAT, IELTS, CEFR va TOEFL mashqlarini boshlash uchun akkaunt oching.', 'Создайте аккаунт, чтобы начать подготовку к SAT, IELTS, CEFR и TOEFL.', 'Create an account to start practising for SAT, IELTS, CEFR and TOEFL.')}
          </p>
          <button type="button" onClick={() => setAccountOpen(true)} className="mt-7 rounded-xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-cyan-300 dark:text-slate-950 dark:hover:bg-cyan-200">
            {tx('Akkaunt ochish', 'Создать аккаунт', 'Create an account')}
          </button>
          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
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
      <AuthModal isOpen={accountOpen} onClose={() => setAccountOpen(false)} />
    </div>
  );
}
