'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  Sparkles,
  BookOpen,
  BookA,
  Calculator,
  Award,
  Menu,
  X,
  ArrowRight,
  Flame,
  Zap,
  Gem,
  Sun,
  Moon,
  Headphones,
  User,
  GraduationCap,
  School,
  PlusCircle,
  Gamepad2,
  BrainCircuit,
  ChevronDown,
  ShieldAlert,
  LogOut,
  BarChart3,
  Mic,
  Compass,
} from 'lucide-react';
import { sound } from '@/lib/sound';
import { stopSpeech } from '@/lib/speech';
import { useGamification } from '@/lib/xp-store';
import { useTheme } from '@/lib/theme-provider';
import { useAuth } from '@/lib/auth-store';
import { useLanguage } from '@/lib/i18n';
import StreakModal from '@/components/StreakModal';
import { YuBookEmblem } from '@/components/YuLogo';
import AuthModal from '@/components/AuthModal';
import TeacherStudioModal from '@/components/TeacherStudioModal';
import AiSpeakingPartnerModal from '@/components/AiSpeakingPartnerModal';
import IeltsGameModal from '@/components/IeltsGameModal';
import DictionaryModal from '@/components/DictionaryModal';
import DesmosModal from '@/components/DesmosModal';
import FormulaSheetModal from '@/components/FormulaSheetModal';

interface NavbarProps {
  onOpenDictionary?: () => void;
  onOpenShadowing?: () => void;
  onOpenDesmos?: () => void;
  onOpenFormula?: () => void;
  onOpenPricing?: () => void;
  onOpenSpeakingAi?: () => void;
  onOpenIeltsGames?: () => void;
}

export default function Navbar({
  onOpenDictionary,
  onOpenShadowing,
  onOpenDesmos,
  onOpenFormula,
  onOpenPricing,
  onOpenSpeakingAi,
  onOpenIeltsGames,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  // Modals state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [streakModalOpen, setStreakModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authDefaultTab, setAuthDefaultTab] = useState<'register' | 'analytics'>('register');
  const [teacherStudioOpen, setTeacherStudioOpen] = useState(false);
  const [speakingAiOpen, setSpeakingAiOpen] = useState(false);
  const [ieltsGamesOpen, setIeltsGamesOpen] = useState(false);
  const [dictModalInternalOpen, setDictModalInternalOpen] = useState(false);
  const [desmosInternalOpen, setDesmosInternalOpen] = useState(false);
  const [formulaInternalOpen, setFormulaInternalOpen] = useState(false);

  // Dropdowns state
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  const toolsDropdownRef = useRef<HTMLDivElement | null>(null);
  const userDropdownRef = useRef<HTMLDivElement | null>(null);
  const langDropdownRef = useRef<HTMLDivElement | null>(null);

  const { xp, streak, isBlocked } = useGamification();
  const { theme, toggleTheme } = useTheme();
  const { user, isTeacher, logout } = useAuth();
  const { lang, setLang, t, tx, currentFlag, LANGUAGES } = useLanguage();

  // Close dropdowns on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (toolsDropdownRef.current && !toolsDropdownRef.current.contains(e.target as Node)) {
        setToolsDropdownOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target as Node)) {
        setLangDropdownOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setToolsDropdownOpen(false);
        setUserDropdownOpen(false);
        setLangDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleNavClick = () => {
    sound.playClick();
    stopSpeech();
    setMobileMenuOpen(false);
  };

  const handleOpenDictionary = () => {
    sound.playClick();
    if (onOpenDictionary) onOpenDictionary();
    else setDictModalInternalOpen(true);
    setToolsDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const handleOpenDesmos = () => {
    sound.playClick();
    if (onOpenDesmos) onOpenDesmos();
    else setDesmosInternalOpen(true);
    setToolsDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const handleOpenFormula = () => {
    sound.playClick();
    if (onOpenFormula) onOpenFormula();
    else setFormulaInternalOpen(true);
    setToolsDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const handleOpenAiSpeaking = () => {
    sound.playClick();
    if (onOpenSpeakingAi) onOpenSpeakingAi();
    else setSpeakingAiOpen(true);
    setToolsDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const handleOpenIeltsGames = () => {
    sound.playClick();
    if (onOpenIeltsGames) onOpenIeltsGames();
    else setIeltsGamesOpen(true);
    setToolsDropdownOpen(false);
    setMobileMenuOpen(false);
  };



  const scrollToPricing = () => {
    sound.playClick();
    if (onOpenPricing) {
      onOpenPricing();
    } else {
      if (pathname !== '/') {
        router.push('/#yu-pricing-section');
        return;
      }
      const el = document.getElementById('yu-pricing-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
    setToolsDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const scrollToIelts = () => {
    sound.playClick();
    stopSpeech();
    setMobileMenuOpen(false);
    router.push('/ielts');
  };

  const scrollToShadowing = () => {
    sound.playClick();
    if (onOpenShadowing) {
      onOpenShadowing();
    } else {
      if (pathname !== '/shadowing') {
        router.push('/shadowing');
        return;
      }
      const el = document.getElementById('shadowing-studio');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
    setMobileMenuOpen(false);
  };

  useEffect(() => {
    const handleVoiceAction = (event: Event) => {
      const action = (event as CustomEvent<{ action?: string }>).detail?.action;
      if (action === 'open-tools') {
        if (window.matchMedia('(max-width: 1023px)').matches) setMobileMenuOpen(true);
        else setToolsDropdownOpen(true);
      }
      else if (action === 'open-mobile-menu') setMobileMenuOpen(true);
      else if (action === 'open-shadowing') scrollToShadowing();
      else if (action === 'open-speaking') handleOpenAiSpeaking();
      else if (action === 'open-dictionary') handleOpenDictionary();
      else if (action === 'open-desmos') handleOpenDesmos();
      else if (action === 'open-games') handleOpenIeltsGames();
    };
    window.addEventListener('yu-voice-action', handleVoiceAction);
    return () => window.removeEventListener('yu-voice-action', handleVoiceAction);
  }, [pathname, onOpenShadowing, onOpenSpeakingAi, onOpenDictionary, onOpenDesmos, onOpenIeltsGames]);

  const scrollToGrantCalculator = () => {
    sound.playClick();
    if (pathname !== '/') {
      router.push('/#grant-calculator');
      return;
    }
    const el = document.getElementById('grant-calculator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
    setToolsDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const handleOpenAuth = (tab: 'register' | 'analytics') => {
    sound.playClick();
    setAuthDefaultTab(tab);
    setAuthModalOpen(true);
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const handleThemeToggle = () => {
    sound.playClick();
    toggleTheme();
  };

  const handleLogout = () => {
    sound.playClick();
    logout();
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Spacer for fixed floating capsule navbar */}
      <div className="h-[64px] sm:h-[72px] w-full shrink-0" aria-hidden="true" />
      {isBlocked && (
        <div className="w-full bg-rose-600 text-white text-center text-xs font-bold py-2 px-4 shadow-md">
          ⚠️ {tx(
            "Hisobingiz administrator tomonidan vaqtincha cheklangan. Qo'shimcha ma'lumot uchun adminga murojaat qiling.",
            'Ваш аккаунт временно ограничен администратором.',
            'Your account has been restricted by an administrator.'
          )}
        </div>
      )}
      {/* ================= 1. EXECUTIVE COMPACT FLOATING CAPSULE NAVBAR ================= */}
      <header className="topqir-floating-header fixed top-2 sm:top-3 left-0 right-0 z-50 w-full max-w-[1320px] mx-auto px-2 sm:px-4">
        <div className="header-capsule-container bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border border-slate-200/90 dark:border-slate-800/90 rounded-full shadow-[0_8px_30px_rgba(15,23,42,0.08)] !h-12 sm:!h-[54px] !px-3.5 sm:!px-5 flex items-center justify-between !gap-3 lg:!gap-5 transition-all">
          
          {/* Brand Logo & Name (Compact Left Zone) */}
          <Link 
            href="/" 
            onClick={handleNavClick}
            className="capsule-brand-group flex items-center gap-2 shrink-0 cursor-pointer text-decoration-none select-none"
            title="YU Academy Asosiy Sahifa"
          >
            <div className="w-[36px] h-[36px] rounded-[11px] bg-white border border-[#6F90A2]/45 shadow-sm flex items-center justify-center shrink-0 overflow-hidden">
              <YuBookEmblem className="w-full h-full" />
            </div>
            <div className="flex items-center whitespace-nowrap">
              <span
                className="font-extrabold text-sm sm:text-base tracking-[0.07em] text-[#0E1E40] dark:text-white"
                style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
              >
                YU ACADEMY
              </span>
            </div>
          </Link>

          {/* Center Nav Tabs (Clean, Compact, Non-Overlapping 5-Item Bar) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 shrink-0">
            <Link
              href="/"
              onClick={handleNavClick}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-all whitespace-nowrap ${
                pathname === '/'
                  ? 'bg-sky-500/12 text-sky-600 dark:bg-cyan-500/15 dark:text-cyan-300 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t('nav_home_short', 'Asosiy')}
            </Link>

            <Link
              href="/sat"
              onClick={handleNavClick}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-all whitespace-nowrap ${
                pathname === '/sat' || pathname === '/tests'
                  ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t('nav_mock', 'SAT Mock')}
            </Link>

            <Link
              href="/ielts"
              onClick={handleNavClick}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-all whitespace-nowrap ${
                pathname === '/ielts'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t('nav_ielts', 'IELTS')}
            </Link>

            <Link
              href="/questions"
              onClick={handleNavClick}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-all whitespace-nowrap ${
                pathname === '/questions'
                  ? 'bg-sky-500/12 text-sky-600 dark:bg-cyan-500/15 dark:text-cyan-300 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t('nav_bank_short', 'Savollar')}
            </Link>

            <Link
              href="/dictionary"
              onClick={handleNavClick}
              className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-all whitespace-nowrap inline-flex items-center gap-1 ${
                pathname === '/dictionary'
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>📖 {tx("Lug'at", 'Словарь', 'Dictionary')}</span>
            </Link>

            {/* Trenajyorlar (Compact Dropdown with Shadowing, Desmos, AI Speaking, Games, Dictionary, Pricing) */}
            <div className="relative shrink-0" ref={toolsDropdownRef}>
              <button
                onClick={() => { sound.playClick(); setToolsDropdownOpen(!toolsDropdownOpen); }}
                className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer whitespace-nowrap ${
                  toolsDropdownOpen
                    ? 'text-cyan-600 dark:text-cyan-400 font-bold bg-slate-100 dark:bg-slate-800'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span>{t('nav_tools', 'Trenajyorlar')}</span>
                  <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${toolsDropdownOpen ? 'rotate-180 text-cyan-500' : 'text-slate-400'}`} />
                </div>
              </button>

              {/* Trenajyorlar Popover Menu */}
              {toolsDropdownOpen && (
                <div className="absolute right-0 mt-3 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-2.5 space-y-1.5 animate-in fade-in slide-in-from-top-2 z-50">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 block">
                    {tx('AI & IELTS Mashqlar', 'AI и тренажеры IELTS', 'AI & IELTS Labs')}
                  </span>

                  <button
                    onClick={() => { setToolsDropdownOpen(false); scrollToShadowing(); }}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-950/40 hover:text-sky-600 dark:hover:text-sky-400 transition-all text-left cursor-pointer"
                  >
                    <Mic className="w-4 h-4 text-sky-500 shrink-0" />
                    <div>
                      <span className="font-bold block">Shadowing Studio (1,060+)</span>
                      <span className="text-[10px] text-slate-400 block font-normal">
                        {tx('UK/US talaffuz va mikrofon tahlili', 'Произношение UK/US и анализ речи', 'UK/US pronunciation & mic analyzer')}
                      </span>
                    </div>
                  </button>

                  <button
                    onClick={handleOpenAiSpeaking}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 hover:text-cyan-600 dark:hover:text-cyan-400 transition-all text-left cursor-pointer"
                  >
                    <BrainCircuit className="w-4 h-4 text-cyan-500 shrink-0" />
                    <div>
                      <span className="font-bold block">AI Voice Speaking Partner</span>
                      <span className="text-[10px] text-slate-400 block font-normal">
                        {tx('Real-vaqtda mikrofonda suhbat', 'Разговор с ИИ в реальном времени', 'Real-time voice conversation')}
                      </span>
                    </div>
                  </button>

                  <button
                    onClick={handleOpenIeltsGames}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-amber-50 dark:hover:bg-amber-950/40 hover:text-amber-600 dark:hover:text-amber-400 transition-all text-left cursor-pointer"
                  >
                    <Gamepad2 className="w-4 h-4 text-amber-500 shrink-0" />
                    <div>
                      <span className="font-bold block">{tx("IELTS C1–C2 Akademik Lab", 'Академ-лаб IELTS C1–C2', 'IELTS C1–C2 Skill Labs')}</span>
                      <span className="text-[10px] text-slate-400 block font-normal">Lexis, TFNG &amp; Coherence arena</span>
                    </div>
                  </button>

                  <Link
                    href="/dictionary"
                    onClick={() => { sound.playClick(); setToolsDropdownOpen(false); }}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all text-left cursor-pointer"
                  >
                    <BookA className="w-4 h-4 text-emerald-500 shrink-0" />
                    <div>
                      <span className="font-bold block">{tx("50,000+ Lug'at (CEFR • SAT • IELTS • TOEFL)", 'Словарь 50,000+ (CEFR • SAT • IELTS • TOEFL)', '50,000+ Dictionary (CEFR • SAT • IELTS • TOEFL)')}</span>
                      <span className="text-[10px] text-slate-400 block font-normal">{tx("Alohida sahifa • Flashcard", 'Отдельная страница • Flashcard', 'Dedicated Page • Flashcard')}</span>
                    </div>
                  </Link>

                  <div className="w-full h-px bg-slate-100 dark:bg-slate-800 my-1" />

                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 block">
                    {tx('Digital SAT & Matematika', 'Digital SAT и Математика', 'Digital SAT & Math')}
                  </span>

                  <button
                    onClick={handleOpenDesmos}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-950/40 hover:text-sky-600 dark:hover:text-sky-400 transition-all text-left cursor-pointer"
                  >
                    <Calculator className="w-4 h-4 text-sky-500 shrink-0" />
                    <div>
                      <span className="font-bold block">{tx('Desmos Kalkulyator', 'Калькулятор Desmos', 'Desmos Calculator')}</span>
                      <span className="text-[10px] text-slate-400 block font-normal">
                        {tx('100% rasmiy grafik chizish', '100% официальные графики', '100% official graphing engine')}
                      </span>
                    </div>
                  </button>

                  <button
                    onClick={handleOpenFormula}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all text-left cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
                    <div>
                      <span className="font-bold block">{tx('Formulalar Varaqasi', 'Лист формул SAT', 'Formula Sheet')}</span>
                      <span className="text-[10px] text-slate-400 block font-normal">
                        {tx('College Board rasmiy varaqasi', 'Официальные формулы College Board', 'Official College Board reference')}
                      </span>
                    </div>
                  </button>

                  <button
                    onClick={scrollToGrantCalculator}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-600 dark:hover:text-blue-400 transition-all text-left cursor-pointer"
                  >
                    <Compass className="w-4 h-4 text-blue-500 shrink-0" />
                    <div>
                      <span className="font-bold block">{tx('Xalqaro Grant Kompasi', 'Компас международных грантов', 'Global Scholarship Compass')}</span>
                      <span className="text-[10px] text-slate-400 block font-normal">Ivy League, KAIST &amp; Grants</span>
                    </div>
                  </button>

                  <div className="w-full h-px bg-slate-100 dark:bg-slate-800 my-1" />

                  <button
                    onClick={scrollToPricing}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-all text-left cursor-pointer"
                  >
                    <Gem className="w-4 h-4 text-purple-500 shrink-0" />
                    <div>
                      <span className="font-bold block">{tx('Tariflar & Obunalar', 'Тарифы и Подписки', 'Plans & Subscriptions')}</span>
                      <span className="text-[10px] text-slate-400 block font-normal">
                        {tx('Cheksiz testlar va AI tahlili', 'Безлимитные тесты и ИИ-разбор', 'Unlimited mocks & AI analysis')}
                      </span>
                    </div>
                  </button>
                </div>
              )}
            </div>

            <Link
              href="/#yu-pricing-section"
              onClick={handleNavClick}
              className="hidden xl:inline-flex items-center rounded-full px-2.5 py-1.5 text-xs font-bold text-teal-800 transition hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-slate-800"
            >
              {tx('Tariflar', 'Тарифы', 'Plans')}
            </Link>

          </nav>

          {/* Right Controls Group (with hairline divider so nav never collides with XP pill) */}
          <div className="flex items-center gap-2 shrink-0 pl-1 lg:border-l lg:border-slate-200/80 dark:lg:border-slate-800 lg:pl-4">
            
            {/* Compact Streak & XP Pill */}
            {user && (
              <button
                onClick={() => {
                  sound.playClick();
                  setStreakModalOpen(true);
                }}
                title={`Faol seriya: ${streak} kun • ${xp.toLocaleString()} XP`}
                className="header-streak-pill inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-amber-500/35 bg-amber-500/10 text-[11px] font-bold text-amber-700 dark:text-amber-300 hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <span className="font-extrabold">🔥{streak}</span>
                <span className="text-amber-400/70">•</span>
                <span className="text-cyan-600 dark:text-cyan-400 font-mono font-bold">
                  ⚡{xp.toLocaleString()}
                </span>
              </button>
            )}

            {/* Direct 1-click Dark / Light Mode Toggle */}
            <button
              onClick={() => {
                sound.playClick();
                toggleTheme();
              }}
              title={theme === 'dark' ? tx("Kunduzgi rejimga o'tish", 'Переключить на светлую тему', 'Switch to Light Mode') : tx("Tungi rejimga o'tish", 'Переключить на тёмную тему', 'Switch to Dark Mode')}
              className="capsule-circle-btn w-8 h-8 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
            </button>

            {/* 🌐 Language Switcher Dropdown Window (O'zbek, Rus, Ingliz) */}
            <div className="relative shrink-0" ref={langDropdownRef}>
              <button
                onClick={() => {
                  sound.playClick();
                  setLangDropdownOpen(!langDropdownOpen);
                }}
                title="Tilni tanlash / Выберите язык / Select language"
                className={`capsule-circle-btn w-8 h-8 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 flex items-center justify-center text-base shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0 ${
                  langDropdownOpen ? 'ring-2 ring-sky-500/50 bg-sky-50 dark:bg-slate-700' : ''
                }`}
                aria-label="Tilni almashtirish"
              >
                <span>{currentFlag}</span>
              </button>

              {/* Til almashtirish oynasi (Language Popover Window) */}
              {langDropdownOpen && (
                <div className="absolute right-0 mt-2.5 w-64 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 shadow-2xl p-2.5 space-y-1.5 animate-in fade-in slide-in-from-top-2 z-50">
                  <div className="flex items-center justify-between px-2 pt-1 pb-1.5 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      🌐 {t('select_language', 'Tilni tanlang')}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 font-mono">
                      {lang.toUpperCase()}
                    </span>
                  </div>

                  <div className="space-y-1 pt-1">
                    {LANGUAGES.map((item) => {
                      const isActive = lang === item.code;
                      return (
                        <button
                          key={item.code}
                          onClick={() => {
                            sound.playClick();
                            setLang(item.code);
                            setLangDropdownOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isActive
                              ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-300/70 dark:border-sky-500/40 shadow-sm'
                              : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="text-xl shrink-0 leading-none">{item.flag}</span>
                            <div className="text-left">
                              <span className="font-bold block leading-tight">{item.nativeName}</span>
                              <span className="text-[10px] text-slate-400 block font-normal leading-tight">{item.label}</span>
                            </div>
                          </div>
                          {isActive && (
                            <span className="w-5 h-5 rounded-full bg-sky-500 text-white flex items-center justify-center text-[10px] font-bold shadow-sm">
                              ✓
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* User Account / Auth Buttons */}
            {user ? (
              <div className="relative shrink-0" ref={userDropdownRef}>
                <button
                  onClick={() => { sound.playClick(); setUserDropdownOpen(!userDropdownOpen); }}
                  className="h-8 sm:h-9 inline-flex items-center gap-1.5 px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer"
                  title={`${user.name}`}
                >
                  {user.role === 'teacher' ? (
                    <School className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  ) : (
                    <GraduationCap className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                  )}
                  <span className="max-w-[75px] sm:max-w-[100px] truncate font-semibold">
                    {user.name.split(' ')[0]}
                  </span>
                  <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${userDropdownOpen ? 'rotate-180 text-cyan-500' : 'text-slate-400'}`} />
                </button>

                {/* Profile Dropdown Popover */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-3 space-y-2 animate-in fade-in slide-in-from-top-2 z-50">
                    <div className="pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 dark:text-white truncate block">
                          {user.name}
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                          {user.role === 'teacher' ? tx('Ustoz', 'Учитель', 'Teacher') : tx("O'quvchi", 'Ученик', 'Student')}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 truncate block mt-0.5">
                        {user.email}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <button
                        onClick={() => handleOpenAuth('analytics')}
                        className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 hover:text-cyan-600 dark:hover:text-cyan-400 transition-all text-left cursor-pointer"
                      >
                        <BarChart3 className="w-4 h-4 text-cyan-500 shrink-0" />
                        <span>{tx('Akkaunt Tahlili & Natijalarim', 'Аналитика и Мои результаты', 'Account Analytics & Results')}</span>
                      </button>

                      <button
                        onClick={() => { setStreakModalOpen(true); setUserDropdownOpen(false); }}
                        className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-amber-50 dark:hover:bg-amber-950/40 hover:text-amber-600 dark:hover:text-amber-400 transition-all text-left cursor-pointer"
                      >
                        <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                        <span>{tx('Kunlik Reja & XP', 'Ежедневный план & XP', 'Daily Goal & XP')} ({xp.toLocaleString()})</span>
                      </button>

                      {isTeacher && (
                        <button
                          onClick={() => { setTeacherStudioOpen(true); setUserDropdownOpen(false); }}
                          className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-all text-left cursor-pointer"
                        >
                          <PlusCircle className="w-4 h-4 text-amber-500 shrink-0" />
                          <span>{tx('Ustoz Test Studiyasi', 'Студия тестов учителя', 'Teacher Test Studio')}</span>
                        </button>
                      )}

                      <button
                        onClick={scrollToPricing}
                        className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-left cursor-pointer"
                      >
                        <Gem className="w-4 h-4 text-purple-500 shrink-0" />
                        <span>{tx('Tariflar & Obunalar', 'Тарифы и Подписки', 'Plans & Subscriptions')}</span>
                      </button>
                    </div>

                    <div className="w-full h-px bg-slate-100 dark:bg-slate-800 my-1" />

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>{tx('Akkauntdan Chiqish', 'Выйти из аккаунта', 'Sign Out')}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Account entry point */
              <div className="hidden sm:flex items-center gap-1.5 shrink-0 pr-1.5">
                <button
                  onClick={() => handleOpenAuth('register')}
                  className="px-3 sm:px-3.5 py-1.5 rounded-full border border-teal-700 bg-teal-700 text-xs font-bold text-white shadow-sm transition-all hover:border-teal-800 hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 cursor-pointer whitespace-nowrap dark:border-teal-400 dark:bg-teal-400 dark:text-slate-950 dark:hover:border-teal-300 dark:hover:bg-teal-300"
                >
                  {t('btn_register', "Ro'yxatdan o'tish")}
                </button>
              </div>
            )}

            {/* Mobile Hamburger Trigger */}
            <div className="flex lg:hidden items-center shrink-0">
              <button
                onClick={() => { sound.playClick(); setMobileMenuOpen(!mobileMenuOpen); }}
                className="h-8 w-8 inline-flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>

          </div>

        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-2xl space-y-4 animate-in slide-in-from-top-2 max-h-[82vh] overflow-y-auto">
            {/* Mobile Language Switcher (UZ, RU, EN) */}
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-750">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  🌐 {t('select_language', 'Tilni tanlang')}
                </span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 font-mono">
                  {lang.toUpperCase()}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {LANGUAGES.map((item) => {
                  const isActive = lang === item.code;
                  return (
                    <button
                      key={item.code}
                      onClick={() => {
                        sound.playClick();
                        setLang(item.code);
                      }}
                      className={`py-2 px-1 rounded-xl text-center border transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                        isActive
                          ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-300 font-bold shadow-sm'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750'
                      }`}
                    >
                      <span className="text-xl leading-none">{item.flag}</span>
                      <span className="text-[11px] font-semibold truncate w-full">{item.nativeName}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* User Account Bar on Mobile */}
            {user ? (
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    {user.name}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {user.role === 'teacher' ? '👨‍🏫 Ustoz' : '🎓 O\'quvchi'} • <b className="font-mono text-cyan-600">{xp.toLocaleString()} XP</b>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleOpenAuth('analytics')}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-cyan-700 dark:text-cyan-300 bg-cyan-500/10 border border-cyan-500/25"
                  >
                    Tahlil
                  </button>
                  <button
                    onClick={handleLogout}
                    className="px-2.5 py-1.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-500/10 border border-rose-500/25"
                  >
                    Chiqish
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <button
                  onClick={() => handleOpenAuth('register')}
                  className="py-2.5 px-3 rounded-xl font-bold text-xs bg-teal-700 hover:bg-teal-800 dark:bg-teal-400 dark:hover:bg-teal-300 text-white dark:text-slate-950 flex items-center justify-center gap-1.5 border border-teal-700 dark:border-teal-400 cursor-pointer"
                >
                  {t('btn_register', "Ro'yxatdan o'tish")}
                </button>
              </div>
            )}

            {/* Mobile Nav Links */}
            <div className="space-y-1">
              <Link href="/guides" onClick={() => setMobileMenuOpen(false)} className="block rounded-xl px-3 py-2 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800">
                {tx('Qo‘llanmalar', 'Руководства', 'Guides')}
              </Link>
              <Link
                href="/"
                onClick={handleNavClick}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <div className="flex items-center gap-2">
                  <span>🏠</span>
                  <span>{t('nav_home', 'Asosiy Sahifa')}</span>
                </div>
              </Link>

              <Link
                href="/sat"
                onClick={handleNavClick}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <div className="flex items-center gap-2">
                  <span>⏱️</span>
                  <span>{t('nav_mock', 'SAT Mock')} (Bluebook 2026)</span>
                </div>
              </Link>

              <Link
                href="/ielts"
                onClick={handleNavClick}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-950/50"
              >
                <div className="flex items-center gap-2">
                  <span>🎓</span>
                  <span>{tx('IELTS Tayyorgarlik & Testlar', 'IELTS Подготовка и Тесты', 'IELTS Prep & Tests')}</span>
                </div>
              </Link>

              <Link
                href="/questions"
                onClick={handleNavClick}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <div className="flex items-center gap-2">
                  <span>📚</span>
                  <span>{t('nav_bank', 'Savollar Bazasi')}</span>
                </div>
              </Link>

              <Link
                href="/dictionary"
                onClick={handleNavClick}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-amber-700 dark:text-amber-300 bg-amber-50/70 dark:bg-amber-950/30 hover:bg-amber-100 dark:hover:bg-amber-950/50"
              >
                <div className="flex items-center gap-2">
                  <span>📖</span>
                  <span>{tx("50,000+ Rasmiy Lug'at", 'Словарь 50,000+', '50,000+ Dictionary')}</span>
                </div>
              </Link>

              <button
                onClick={scrollToShadowing}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40 border border-sky-500/25 text-left"
              >
                <div className="flex items-center gap-2">
                  <span>🎙️</span>
                  <span>{t('nav_shadowing', 'Shadowing')} Studio (1,060+)</span>
                </div>
                <span className="text-xs bg-sky-500 text-white px-2 py-0.5 rounded-full font-mono">NEW</span>
              </button>

              <button
                onClick={handleOpenDictionary}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-left"
              >
                <div className="flex items-center gap-2">
                  <span>📖</span>
                  <span>{tx("50,000+ Lug'at (Barcha Sertifikatlar)", 'Словарь 50,000+ (Все сертификаты)', '50,000+ Dictionary (All Certificates)')}</span>
                </div>
              </button>

              <button
                onClick={scrollToPricing}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-left"
              >
                <div className="flex items-center gap-2">
                  <span>💎</span>
                  <span>{tx('Tariflar & Obunalar', 'Тарифы и Подписки', 'Plans & Subscriptions')}</span>
                </div>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Internal Modals */}
      <StreakModal isOpen={streakModalOpen} onClose={() => setStreakModalOpen(false)} />
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} defaultTab={authDefaultTab} />
      <TeacherStudioModal isOpen={teacherStudioOpen} onClose={() => setTeacherStudioOpen(false)} />
      <AiSpeakingPartnerModal isOpen={speakingAiOpen} onClose={() => setSpeakingAiOpen(false)} />
      <IeltsGameModal isOpen={ieltsGamesOpen} onClose={() => setIeltsGamesOpen(false)} />
      <DictionaryModal isOpen={dictModalInternalOpen} onClose={() => setDictModalInternalOpen(false)} />
      <DesmosModal isOpen={desmosInternalOpen} onClose={() => setDesmosInternalOpen(false)} />
      <FormulaSheetModal isOpen={formulaInternalOpen} onClose={() => setFormulaInternalOpen(false)} />
    </>
  );
}
