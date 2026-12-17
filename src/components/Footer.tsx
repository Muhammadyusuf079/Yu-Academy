'use client';

import Link from 'next/link';
import { MapPin, Globe, Sparkles, Shield, Lock } from 'lucide-react';
import YuLogo from '@/components/YuLogo';
import { useLanguage } from '@/lib/i18n';

export default function Footer() {
  const { tx } = useLanguage();

  return (
    <footer className="w-full bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80 pt-16 pb-12 mt-20 relative overflow-hidden transition-colors">
      {/* Decorative Gradient glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-8 pb-12 border-b border-slate-200 dark:border-slate-800/60">

          {/* Brand & Geo Section */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="inline-block">
              <YuLogo size="md" />
            </Link>

            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
              {tx(
                "O'zbek tilida SAT, IELTS, CEFR va TOEFLga tayyorlanish uchun onlayn mashqlar, imtihon qo'llanmalari va ingliz tili vositalari.",
                'Онлайн-упражнения, руководства и инструменты для подготовки к SAT, IELTS, CEFR и TOEFL на узбекском языке.',
                'Online practice, exam guides, and English learning tools for SAT, IELTS, CEFR, and TOEFL preparation.'
              )}
            </p>

            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              {tx('Asoschilar: Xurramov Muhammadyusuf va Ilkhomjonov Umar', 'Основатели: Xurramov Muhammadyusuf и Ilkhomjonov Umar', 'Founders: Xurramov Muhammadyusuf and Ilkhomjonov Umar')}
            </p>
            <Link href="/about" className="inline-block text-sm font-semibold text-cyan-700 underline underline-offset-4 hover:text-cyan-600 dark:text-cyan-300 dark:hover:text-cyan-200">
              {tx('YU Academy haqida', 'О YU Academy', 'About YU Academy')}
            </Link>

            {/* GEO Local SEO info */}
            <div className="flex flex-col gap-2 pt-2 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-cyan-500 shrink-0" />
                <span>
                  {tx(
                    "O'zbekiston o'quvchilari uchun onlayn ta'lim platformasi",
                    'Онлайн-платформа для учащихся Узбекистана',
                    'Online learning platform for students in Uzbekistan'
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-sky-500 shrink-0" />
                <span>
                  {tx(
                    "Asosiy til: o'zbekcha",
                    'Основной язык: узбекский',
                    'Primary language: Uzbek'
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              {tx('Imtihonlar & Testlar', 'Экзамены и Тесты', 'Exams & Mock Tests')}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/guides" className="hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors">
                  {tx('Tayyorgarlik qo‘llanmalari', 'Руководства по подготовке', 'Preparation guides')}
                </Link>
              </li>
              <li>
                <Link href="/sat" className="hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors">
                  {tx('Digital SAT Mock Testlar', 'Тесты Digital SAT Mock', 'Digital SAT Mock Tests')}
                </Link>
              </li>
              <li>
                <Link href="/ielts" className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors">
                  {tx('Cambridge IELTS 19–20 Hub', 'Хаб Cambridge IELTS 19–20', 'Cambridge IELTS 19–20 Hub')}
                </Link>
              </li>
              <li>
                <Link href="/tests?catalog=1" className="hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors">
                  {tx('6,200+ Testlar Kutubxonasi', 'Библиотека 6,200+ тестов', '6,200+ Mock Tests Library')}
                </Link>
              </li>
              <li>
                <Link href="/tests?exam=sat_rw" className="hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors">
                  Digital SAT Reading &amp; Writing
                </Link>
              </li>
            </ul>
          </div>

          {/* Interactive Tools */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              {tx('Interaktiv Asboblar', 'Интерактивные тренажеры', 'Interactive Labs')}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="#shadowing-studio" className="hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors">
                  {tx('IELTS Shadowing Studio (Erkak & Ayol)', 'Студия Shadowing (Муж. и Жен.)', 'IELTS Shadowing Studio (Male & Female)')}
                </a>
              </li>
              <li>
                <a href="#ielts-hub-section" className="hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors">
                  AI Voice Speaking Partner
                </a>
              </li>
              <li>
                <a href="#grant-calculator" className="hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors">
                  {tx('AQSH Grant Kalkulyatori', 'Калькулятор грантов США', 'US Scholarship Calculator')}
                </a>
              </li>
              <li>
                <Link href="/dictionary" className="hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors">
                  {tx("50,000+ Alohida Lug'at", 'Отдельный словарь 50,000+', '50,000+ Dedicated Dictionary')}
                </Link>
              </li>
              <li>
                <a href="#yu-pricing-section" className="hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors">
                  {tx('Pro & VIP Tariflar', 'Тарифы Pro & VIP', 'Pro & VIP Plans')}
                </a>
              </li>
            </ul>
          </div>

          {/* Standards & Security */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white mb-4">
              {tx('Tayyorgarlik bo‘yicha', 'Подготовка к экзаменам', 'Exam preparation')}
            </h4>
            <div className="space-y-3 text-xs text-slate-500">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold">
                <Shield className="w-4 h-4 text-emerald-500" />
                <span>{tx('Digital SAT mashqlari', 'Практика Digital SAT', 'Digital SAT practice')}</span>
              </div>
              <p className="leading-relaxed">
                {tx(
                  "SAT Math mashqlari uchun grafik kalkulyator va formulalar varaqasi.",
                  'Графический калькулятор и лист формул для практики SAT Math.',
                  'A graphing calculator and formula sheet for SAT Math practice.'
                )}
              </p>
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold pt-1">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>IELTS</span>
              </div>
              <p className="leading-relaxed">
                {tx(
                  "IELTS Listening, Reading, Writing va Speaking bo'yicha mashqlar.",
                  'Упражнения по IELTS Listening, Reading, Writing и Speaking.',
                  'Practice for IELTS Listening, Reading, Writing, and Speaking.'
                )}
              </p>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            &copy; 2026 YU Academy. {tx('Barcha huquqlar himoyalangan.', 'Все права защищены.', 'All rights reserved.')}
          </div>
          <div className="flex items-center gap-3 text-slate-400">
            <span>Designed for ambitious SAT 1500+ &amp; IELTS 8.5+ scholars</span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
              title={tx('Faqat administrator kodi bilan kirish', 'Вход только с кодом администратора', 'Administrator access code required')}
            >
              <Lock className="w-3 h-3" />
              <span>Admin</span>
            </Link>
          </div>
        </div>

      </div>
    </footer>
  );
}
