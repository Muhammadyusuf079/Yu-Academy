'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { MapPin, Globe, Sparkles, Shield, Lock } from 'lucide-react';
import YuLogo from '@/components/YuLogo';
import AdminModal from '@/components/AdminModal';
import { useLanguage } from '@/lib/i18n';

export default function Footer() {
  const { tx } = useLanguage();
  const [adminOpen, setAdminOpen] = useState(false);

  return (
    <footer className="w-full bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80 pt-16 pb-12 mt-20 relative overflow-hidden transition-colors">
      <AdminModal isOpen={adminOpen} onClose={() => setAdminOpen(false)} />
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
                "1500+ Digital SAT va 8.5 IELTS natijalariga erishish uchun ultra-zamonaviy ta'lim ekotizimi. Rasmiy College Board Bluebook va Cambridge CD-IELTS simulyatori.",
                'Ультрасовременная образовательная экосистема для достижения результатов 1500+ Digital SAT и 8.5 IELTS. Официальный симулятор College Board Bluebook и Cambridge CD-IELTS.',
                'Next-generation educational ecosystem built to achieve 1500+ Digital SAT and Band 8.5 IELTS with official Bluebook and Cambridge simulations.'
              )}
            </p>

            {/* GEO Local SEO info */}
            <div className="flex flex-col gap-2 pt-2 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-cyan-500 shrink-0" />
                <span>
                  {tx(
                    "Bosh ofis: Toshkent shahri, O'zbekiston (Tashkent, UZ)",
                    'Главный офис: г. Ташкент, Узбекистан (Tashkent, UZ)',
                    'Headquarters: Tashkent, Uzbekistan (Tashkent, UZ)'
                  )}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-sky-500 shrink-0" />
                <span>
                  {tx(
                    "Hudud: O'zbekiston & Markaziy Osiyo (Central Asia)",
                    'Регион: Узбекистан и Центральная Азия',
                    'Region: Uzbekistan & Central Asia'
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
              {tx('Standartlar & Xavfsizlik', 'Стандарты и безопасность', 'Standards & Security')}
            </h4>
            <div className="space-y-3 text-xs text-slate-500">
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold">
                <Shield className="w-4 h-4 text-emerald-500" />
                <span>{tx('College Board 2026 Standarti', 'Стандарт College Board 2026', 'College Board 2026 Standard')}</span>
              </div>
              <p className="leading-relaxed">
                {tx(
                  "Bluebook rasmiy imtihon interfeysi va o'rnatilgan Desmos kalkulyatori.",
                  'Официальный интерфейс экзамена Bluebook и встроенный калькулятор Desmos.',
                  'Official Bluebook testing interface with built-in Desmos graphing calculator.'
                )}
              </p>
              <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold pt-1">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Cambridge IELTS</span>
              </div>
              <p className="leading-relaxed">
                {tx(
                  'Band 8.5 va 9.0 native speaker audio modellari va rasmiy mezonlar.',
                  'Аудиомодели носителей языка Band 8.5–9.0 и официальные критерии оценки.',
                  'Band 8.5–9.0 native speaker audio models and official assessment rubrics.'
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
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-500 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors cursor-pointer"
              title={tx('Faqat administrator kodi bilan kirish', 'Вход только с кодом администратора', 'Administrator access code required')}
            >
              <Lock className="w-3 h-3" />
              <span>Admin</span>
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
}
