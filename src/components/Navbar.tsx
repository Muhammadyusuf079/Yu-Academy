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
import { useGamification } from '@/lib/xp-store';
import { useTheme } from '@/lib/theme-provider';
import { useAuth } from '@/lib/auth-store';
import StreakModal from '@/components/StreakModal';
import AuthModal from '@/components/AuthModal';
import TeacherStudioModal from '@/components/TeacherStudioModal';
import AiSpeakingPartnerModal from '@/components/AiSpeakingPartnerModal';
import IeltsGameModal from '@/components/IeltsGameModal';
import AdminModal from '@/components/AdminModal';
import DictionaryModal from '@/components/DictionaryModal';
import DesmosModal from '@/components/DesmosModal';
import FormulaSheetModal from '@/components/FormulaSheetModal';

interface NavbarProps {
  onOpenDictionary?: () => void;
  onOpenDesmos?: () => void;
  onOpenFormula?: () => void;
  onOpenPricing?: () => void;
  onOpenSpeakingAi?: () => void;
  onOpenIeltsGames?: () => void;
  onOpenAdmin?: () => void;
}

export default function Navbar({
  onOpenDictionary,
  onOpenDesmos,
  onOpenFormula,
  onOpenPricing,
  onOpenSpeakingAi,
  onOpenIeltsGames,
  onOpenAdmin,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  // Modals state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [streakModalOpen, setStreakModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authDefaultTab, setAuthDefaultTab] = useState<'login' | 'register' | 'analytics'>('login');
  const [teacherStudioOpen, setTeacherStudioOpen] = useState(false);
  const [speakingAiOpen, setSpeakingAiOpen] = useState(false);
  const [ieltsGamesOpen, setIeltsGamesOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [dictModalInternalOpen, setDictModalInternalOpen] = useState(false);
  const [desmosInternalOpen, setDesmosInternalOpen] = useState(false);
  const [formulaInternalOpen, setFormulaInternalOpen] = useState(false);

  // Dropdowns state
  const [toolsDropdownOpen, setToolsDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const toolsDropdownRef = useRef<HTMLDivElement | null>(null);
  const userDropdownRef = useRef<HTMLDivElement | null>(null);

  const { xp, streak } = useGamification();
  const { theme, toggleTheme } = useTheme();
  const { user, isTeacher, logout } = useAuth();

  // Close dropdowns on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (toolsDropdownRef.current && !toolsDropdownRef.current.contains(e.target as Node)) {
        setToolsDropdownOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setToolsDropdownOpen(false);
        setUserDropdownOpen(false);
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

  const handleOpenAdminModal = () => {
    sound.playClick();
    if (onOpenAdmin) onOpenAdmin();
    else setAdminModalOpen(true);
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
    if (pathname !== '/') {
      router.push('/#ielts-hub');
      return;
    }
    const el = document.getElementById('ielts-hub');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  const scrollToShadowing = () => {
    sound.playClick();
    if (pathname !== '/') {
      router.push('/#shadowing-studio');
      return;
    }
    const el = document.getElementById('shadowing-studio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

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

  const handleOpenAuth = (tab: 'login' | 'register' | 'analytics') => {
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
      {/* ================= 1. FLOATING CAPSULE NAVBAR (EXACT REPLICA OF USER SCREENSHOT) ================= */}
      <header className="topqir-floating-header sticky top-2 sm:top-3 z-50 w-full max-w-[1420px] mx-auto px-2 sm:px-4">
        <div className="header-capsule-container bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-sky-200/90 dark:border-slate-800 rounded-full shadow-lg shadow-sky-500/10 h-14 sm:h-[58px] px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-4 transition-all">
          
          {/* Brand Logo & Name (Left Zone) */}
          <Link 
            href="/" 
            onClick={handleNavClick}
            className="capsule-brand-group flex items-center gap-2 shrink-0 cursor-pointer text-decoration-none select-none"
            title="YU Academy 2026 Asosiy Sahifa"
          >
            <div className="w-[36px] h-[36px] sm:w-[38px] sm:h-[38px] rounded-[11px] p-0.5 bg-gradient-to-tr from-cyan-500 via-sky-400 to-blue-600 border-2 border-sky-400 shadow-md shadow-sky-500/40 flex items-center justify-center shrink-0">
              <Image 
                src="/icons/icon.svg" 
                alt="YU Academy" 
                width={30} 
                height={30} 
                className="w-full h-full object-contain filter drop-shadow-[0_0_6px_rgba(56,189,248,0.7)]" 
                priority 
              />
            </div>
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="font-extrabold text-base sm:text-lg tracking-tight text-slate-900 dark:text-white">
                Yu Academy
              </span>
              <span className="px-1.5 py-0.5 text-[9.5px] font-mono font-bold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 rounded-full">
                2026
              </span>
            </div>
          </Link>

          {/* Center Nav Tabs (Exact Screenshot Match: Asosiy, Mocklar, Savollar, Shadowing, Trenajyorlar) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2 flex-shrink-0">
            
            {/* 🏠 Asosiy sahifa */}
            <Link
              href="/"
              onClick={handleNavClick}
              className={`capsule-nav-item flex items-center gap-1.5 px-3 py-1.5 text-xs xl:text-sm font-semibold rounded-full transition-all relative ${
                pathname === '/'
                  ? 'active text-cyan-600 dark:text-cyan-400 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>🏠</span>
              <span>Asosiy sahifa</span>
              {pathname === '/' && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-cyan-500 rounded-full shadow-sm" />
              )}
            </Link>

            {/* ⏱️ Mock Imtihonlar */}
            <Link
              href="/tests"
              onClick={handleNavClick}
              className={`capsule-nav-item flex items-center gap-1.5 px-3 py-1.5 text-xs xl:text-sm font-semibold rounded-full transition-all relative ${
                pathname === '/tests'
                  ? 'active text-cyan-600 dark:text-cyan-400 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>⏱️</span>
              <span>Mock Imtihonlar</span>
              {pathname === '/tests' && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-cyan-500 rounded-full shadow-sm" />
              )}
            </Link>

            {/* 📚 Savollar Bazasi */}
            <Link
              href="/questions"
              onClick={handleNavClick}
              className={`capsule-nav-item flex items-center gap-1.5 px-3 py-1.5 text-xs xl:text-sm font-semibold rounded-full transition-all relative ${
                pathname === '/questions'
                  ? 'active text-cyan-600 dark:text-cyan-400 font-bold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <span>📚</span>
              <span>Savollar Bazasi</span>
              {pathname === '/questions' && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 bg-cyan-500 rounded-full shadow-sm" />
              )}
            </Link>

            {/* 🎙️ Shadowing (Prominent Capsule Pill as in Screenshot) */}
            <button
              onClick={scrollToShadowing}
              className="capsule-nav-shadowing-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs xl:text-sm font-bold rounded-full transition-all cursor-pointer"
              title="200+ Multfilm & IELTS Shadowing Studio"
            >
              <span>🎙️</span>
              <span>Shadowing</span>
            </button>

            {/* 🎮 Trenajyorlar (Interactive Dropdown) */}
            <div className="relative shrink-0" ref={toolsDropdownRef}>
              <button
                onClick={() => { sound.playClick(); setToolsDropdownOpen(!toolsDropdownOpen); }}
                className={`capsule-nav-item flex items-center gap-1.5 px-3 py-1.5 text-xs xl:text-sm font-semibold rounded-full transition-all cursor-pointer ${
                  toolsDropdownOpen
                    ? 'text-cyan-600 dark:text-cyan-400 font-bold bg-slate-100 dark:bg-slate-800'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>🎮</span>
                <span>Trenajyorlar</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${toolsDropdownOpen ? 'rotate-180 text-cyan-500' : 'text-slate-400'}`} />
              </button>

              {/* Trenajyorlar Popover Menu */}
              {toolsDropdownOpen && (
                <div className="absolute right-0 mt-3 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-2.5 space-y-1.5 animate-in fade-in slide-in-from-top-2 z-50">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 block">
                    AI &amp; IELTS Mashqlar
                  </span>

                  <button
                    onClick={handleOpenAiSpeaking}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 hover:text-cyan-600 dark:hover:text-cyan-400 transition-all text-left cursor-pointer"
                  >
                    <BrainCircuit className="w-4 h-4 text-cyan-500 shrink-0" />
                    <div>
                      <span className="font-bold block">AI Voice Speaking Partner</span>
                      <span className="text-[10px] text-slate-400 block font-normal">Real-vaqtda mikrofonda suhbat</span>
                    </div>
                  </button>

                  <button
                    onClick={handleOpenIeltsGames}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-amber-50 dark:hover:bg-amber-950/40 hover:text-amber-600 dark:hover:text-amber-400 transition-all text-left cursor-pointer"
                  >
                    <Gamepad2 className="w-4 h-4 text-amber-500 shrink-0" />
                    <div>
                      <span className="font-bold block">IELTS So&apos;z O&apos;yinlari</span>
                      <span className="text-[10px] text-slate-400 block font-normal">Word Match &amp; Collocations arena</span>
                    </div>
                  </button>

                  <button
                    onClick={handleOpenDictionary}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all text-left cursor-pointer"
                  >
                    <BookA className="w-4 h-4 text-emerald-500 shrink-0" />
                    <div>
                      <span className="font-bold block">10,000+ Lug&apos;at (CEFR A1–C2)</span>
                      <span className="text-[10px] text-slate-400 block font-normal">Flashcard &amp; 2026 qidiruv</span>
                    </div>
                  </button>

                  <div className="w-full h-px bg-slate-100 dark:bg-slate-800 my-1" />

                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 block">
                    Digital SAT &amp; Matematika
                  </span>

                  <button
                    onClick={handleOpenDesmos}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-950/40 hover:text-sky-600 dark:hover:text-sky-400 transition-all text-left cursor-pointer"
                  >
                    <Calculator className="w-4 h-4 text-sky-500 shrink-0" />
                    <div>
                      <span className="font-bold block">Desmos Kalkulyator</span>
                      <span className="text-[10px] text-slate-400 block font-normal">100% rasmiy grafik chizish</span>
                    </div>
                  </button>

                  <button
                    onClick={handleOpenFormula}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all text-left cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-indigo-500 shrink-0" />
                    <div>
                      <span className="font-bold block">Formulalar Varaqasi</span>
                      <span className="text-[10px] text-slate-400 block font-normal">College Board rasmiy varaqasi</span>
                    </div>
                  </button>

                  <button
                    onClick={scrollToGrantCalculator}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-600 dark:hover:text-blue-400 transition-all text-left cursor-pointer"
                  >
                    <Compass className="w-4 h-4 text-blue-500 shrink-0" />
                    <div>
                      <span className="font-bold block">Xalqaro Grant Kompasi</span>
                      <span className="text-[10px] text-slate-400 block font-normal">Ivy League, KAIST &amp; Grantlar</span>
                    </div>
                  </button>

                  <div className="w-full h-px bg-slate-100 dark:bg-slate-800 my-1" />

                  <button
                    onClick={scrollToPricing}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-all text-left cursor-pointer"
                  >
                    <Gem className="w-4 h-4 text-purple-500 shrink-0" />
                    <div>
                      <span className="font-bold block">Tariflar &amp; Obunalar</span>
                      <span className="text-[10px] text-slate-400 block font-normal">Cheksiz testlar va AI tahlili</span>
                    </div>
                  </button>

                  <button
                    onClick={handleOpenAdminModal}
                    className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-left cursor-pointer"
                  >
                    <ShieldAlert className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Admin Reestr &amp; Sozlamalar</span>
                  </button>
                </div>
              )}
            </div>

          </nav>

          {/* Right Controls Group (Streak Pill + Flag + Ro'yxatdan o'tish + Kirish) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            
            {/* 🔥 3 Kun • ⚡️ 1,450 XP Pill */}
            <button
              onClick={() => {
                sound.playClick();
                setStreakModalOpen(true);
              }}
              title="Faol o'qish seriyasi: Kunlik Streak va XP"
              className="header-streak-pill inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border border-amber-500/35 bg-amber-500/10 text-xs font-bold text-amber-700 dark:text-amber-300 hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <span className="font-extrabold">🔥 {streak} Kun</span>
              <span className="text-amber-400/80">•</span>
              <span className="text-cyan-600 dark:text-cyan-400 font-mono flex items-center gap-0.5">
                <span>⚡</span>
                <span>{xp.toLocaleString()} XP</span>
              </span>
            </button>

            {/* 🇺🇿 Language / Mode Pill */}
            <button
              onClick={handleThemeToggle}
              title="Til va Rejim sozlamalari (O'zbekcha / Light / Dark)"
              className="capsule-circle-btn w-8 h-8 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 flex items-center justify-center text-sm shadow-sm hover:scale-105 transition-all cursor-pointer shrink-0"
            >
              <span>🇺🇿</span>
            </button>

            {/* User Account / Auth Buttons */}
            {user ? (
              <div className="relative shrink-0" ref={userDropdownRef}>
                <button
                  onClick={() => { sound.playClick(); setUserDropdownOpen(!userDropdownOpen); }}
                  className="h-8 sm:h-9 inline-flex items-center gap-1.5 px-3 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer"
                  title={`${user.name} profil sozlamalari`}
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
                          {user.role === 'teacher' ? 'Ustoz' : 'O\'quvchi'}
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
                        <span>Akkaunt Tahlili &amp; Natijalarim</span>
                      </button>

                      <button
                        onClick={() => { setStreakModalOpen(true); setUserDropdownOpen(false); }}
                        className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-amber-50 dark:hover:bg-amber-950/40 hover:text-amber-600 dark:hover:text-amber-400 transition-all text-left cursor-pointer"
                      >
                        <Zap className="w-4 h-4 text-amber-500 shrink-0" />
                        <span>Kunlik Reja &amp; XP ({xp.toLocaleString()})</span>
                      </button>

                      {isTeacher && (
                        <button
                          onClick={() => { setTeacherStudioOpen(true); setUserDropdownOpen(false); }}
                          className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-all text-left cursor-pointer"
                        >
                          <PlusCircle className="w-4 h-4 text-amber-500 shrink-0" />
                          <span>Ustoz Test Studiyasi</span>
                        </button>
                      )}

                      <button
                        onClick={scrollToPricing}
                        className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-left cursor-pointer"
                      >
                        <Gem className="w-4 h-4 text-purple-500 shrink-0" />
                        <span>Tariflar &amp; Obunalar</span>
                      </button>
                    </div>

                    <div className="w-full h-px bg-slate-100 dark:bg-slate-800 my-1" />

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>Akkauntdan Chiqish</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              /* Auth Buttons (Ro'yxatdan o'tish + Kirish) */
              <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                <button
                  onClick={() => handleOpenAuth('register')}
                  className="capsule-btn-outline px-3 sm:px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-750 transition-all cursor-pointer"
                >
                  Ro&apos;yxatdan o&apos;tish
                </button>

                <button
                  onClick={() => handleOpenAuth('login')}
                  className="capsule-btn-solid px-3.5 sm:px-4 py-1.5 rounded-full bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 text-white border border-sky-400/40 text-xs font-bold shadow-md hover:brightness-110 transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Kirish</span>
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
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleOpenAuth('register')}
                  className="py-2.5 px-3 rounded-xl font-bold text-xs bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-white flex items-center justify-center gap-1.5 border border-slate-200 dark:border-slate-700 cursor-pointer"
                >
                  Ro&apos;yxatdan o&apos;tish
                </button>
                <button
                  onClick={() => handleOpenAuth('login')}
                  className="py-2.5 px-3 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Kirish</span>
                </button>
              </div>
            )}

            {/* Mobile Nav Links */}
            <div className="space-y-1">
              <Link
                href="/"
                onClick={handleNavClick}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <div className="flex items-center gap-2">
                  <span>🏠</span>
                  <span>Asosiy Sahifa</span>
                </div>
              </Link>

              <Link
                href="/tests"
                onClick={handleNavClick}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <div className="flex items-center gap-2">
                  <span>⏱️</span>
                  <span>Mock Imtihonlar (SAT &amp; IELTS)</span>
                </div>
              </Link>

              <Link
                href="/questions"
                onClick={handleNavClick}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <div className="flex items-center gap-2">
                  <span>📚</span>
                  <span>Savollar Bazasi &amp; Mavzular</span>
                </div>
              </Link>

              <button
                onClick={scrollToShadowing}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-bold text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/40 border border-sky-500/25 text-left"
              >
                <div className="flex items-center gap-2">
                  <span>🎙️</span>
                  <span>200+ Multfilm Shadowing Studio</span>
                </div>
                <span className="text-xs bg-sky-500 text-white px-2 py-0.5 rounded-full font-mono">Yangi</span>
              </button>

              <button
                onClick={handleOpenDictionary}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-left"
              >
                <div className="flex items-center gap-2">
                  <span>📖</span>
                  <span>10,000+ Lug&apos;at (CEFR A1–C2)</span>
                </div>
              </button>

              <button
                onClick={scrollToPricing}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-left"
              >
                <div className="flex items-center gap-2">
                  <span>💎</span>
                  <span>Tariflar &amp; Obunalar</span>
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
      <AdminModal isOpen={adminModalOpen} onClose={() => setAdminModalOpen(false)} />
      <DictionaryModal isOpen={dictModalInternalOpen} onClose={() => setDictModalInternalOpen(false)} />
      <DesmosModal isOpen={desmosInternalOpen} onClose={() => setDesmosInternalOpen(false)} />
      <FormulaSheetModal isOpen={formulaInternalOpen} onClose={() => setFormulaInternalOpen(false)} />
    </>
  );
}
