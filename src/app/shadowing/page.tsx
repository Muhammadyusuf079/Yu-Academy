'use client';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ShadowingStudio from '@/components/ShadowingStudio';
import { useLanguage } from '@/lib/i18n';

export default function ShadowingPage() {
  const { tx } = useLanguage();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-3 pb-10 pt-4 sm:px-6">
        <header className="mb-6 rounded-3xl border border-teal-200 bg-gradient-to-br from-white to-teal-50 p-6 dark:border-teal-900 dark:from-slate-900 dark:to-teal-950 sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-700 dark:text-teal-300">YU Academy • IELTS &amp; SAT</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-4xl">{tx('Shadowing va talaffuz studiyasi', 'Студия Shadowing и произношения', 'Shadowing and Pronunciation Studio')}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300 sm:text-base">
            {tx('Akademik gaplarni tinglang, UZ tarjimasini ko‘ring va mikrofon orqali o‘z nutqingizni mashq qiling.', 'Слушайте академические фразы, смотрите перевод на узбекский и тренируйте речь через микрофон.', 'Listen to academic phrases, read Uzbek translations, and practise your own speech with the microphone.')}
          </p>
        </header>
        <div id="shadowing-studio">
          <ShadowingStudio />
        </div>
      </main>
      <Footer />
    </div>
  );
}
