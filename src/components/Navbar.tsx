'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
import YuLogo from '@/components/YuLogo';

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
    setToolsDropdownOpen(false);
    setUserDropdownOpen(false);
  };

  const handleThemeToggle = () => {
    sound.playClick();
    toggleTheme();
  };

  const scrollToPricing = () => {
    sound.playClick();
    setMobileMenuOpen(false);
    setToolsDropdownOpen(false);
    setUserDropdownOpen(false);
    if (onOpenPricing) {
      onOpenPricing();
    } else {
      const el = document.getElementById('yu-pricing-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.location.href = '/#yu-pricing-section';
      }
    }
  };

  const scrollToIelts = () => {
    sound.playClick();
    setMobileMenuOpen(false);
    setToolsDropdownOpen(false);
    setUserDropdownOpen(false);
    const el = document.getElementById('ielts-hub-section') || document.getElementById('shadowing-studio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.location.href = '/#ielts-hub-section';
    }
  };

  const scrollToGrantCalculator = () => {
    sound.playClick();
    setToolsDropdownOpen(false);
    setMobileMenuOpen(false);
    const el = document.getElementById('grant-calculator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.location.href = '/#grant-calculator';
    }
  };

  const handleOpenAiSpeaking = () => {
    sound.playClick();
    setToolsDropdownOpen(false);
    setMobileMenuOpen(false);
    if (onOpenSpeakingAi) {
      onOpenSpeakingAi();
    } else {
      setSpeakingAiOpen(true);
    }
  };

  const handleOpenIeltsGames = () => {
    sound.playClick();
    setToolsDropdownOpen(false);
    setMobileMenuOpen(false);
    if (onOpenIeltsGames) {
      onOpenIeltsGames();
    } else {
      setIeltsGamesOpen(true);
    }
  };

  const handleOpenAdminModal = () => {
    sound.playClick();
    setToolsDropdownOpen(false);
    setMobileMenuOpen(false);
    if (onOpenAdmin) {
      onOpenAdmin();
    } else {
      setAdminModalOpen(true);
    }
  };

  const handleOpenDictionary = () => {
    sound.playClick();
    setMobileMenuOpen(false);
    setToolsDropdownOpen(false);
    if (onOpenDictionary) {
      onOpenDictionary();
    } else {
      setDictModalInternalOpen(true);
    }
  };

  const handleOpenDesmos = () => {
    sound.playClick();
    setToolsDropdownOpen(false);
    setMobileMenuOpen(false);
    if (onOpenDesmos) {
      onOpenDesmos();
    } else {
      setDesmosInternalOpen(true);
    }
  };

  const handleOpenFormula = () => {
    sound.playClick();
    setToolsDropdownOpen(false);
    setMobileMenuOpen(false);
    if (onOpenFormula) {
      onOpenFormula();
    } else {
      setFormulaInternalOpen(true);
    }
  };

  const handleOpenAuth = (tab: 'login' | 'register' | 'analytics' = 'login') => {
    sound.playClick();
    setAuthDefaultTab(tab);
    setAuthModalOpen(true);
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    sound.playClick();
    logout();
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* ================= BALANCED, PROPORTIONATE & FLAT STICKY HEADER ================= */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-white/95 dark:bg-slate-900/95 border-b border-slate-200/80 dark:border-slate-800/80 shadow-sm transition-colors duration-200">
        <div className="max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-18 gap-3 lg:gap-6 flex-nowrap whitespace-nowrap">
            
            {/* 1. LEFT SECTION: Prominent Brand + Core Study Navigation (Balanced Visual Weight) */}
            <div className="flex items-center gap-4 xl:gap-6 shrink-0 min-w-0">
              
              {/* Brand Logo & Title */}
              <Link 
                href="/" 
                onClick={handleNavClick}
                className="flex items-center focus:outline-none shrink-0"
                title="YU Academy 2026 Asosiy Sahifa"
              >
                <YuLogo size="md" />
              </Link>

              {/* Core Learning Navigation Tabs (Directly balanced on the left) */}
              <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 shrink-0">
                
                {/* Asosiy */}
                <Link
                  href="/"
                  onClick={handleNavClick}
                  className={`h-9 px-3 rounded-xl inline-flex items-center justify-center text-xs xl:text-sm font-semibold transition-all shrink-0 ${
                    pathname === '/'
                      ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-bold border border-cyan-500/20 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  Asosiy
                </Link>

                {/* Mock Testlar */}
                <Link
                  href="/tests"
                  onClick={handleNavClick}
                  className={`h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs xl:text-sm font-semibold transition-all shrink-0 ${
                    pathname === '/tests'
                      ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-bold border border-cyan-500/20 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Award className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                  <span>Mock Testlar</span>
                </Link>

                {/* IELTS Hub */}
                <button
                  onClick={scrollToIelts}
                  className="h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs xl:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-all shrink-0 cursor-pointer"
                >
                  <Headphones className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>IELTS Hub</span>
                </button>

                {/* Savollar Bazasi */}
                <Link
                  href="/questions"
                  onClick={handleNavClick}
                  className={`h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs xl:text-sm font-semibold transition-all shrink-0 ${
                    pathname === '/questions'
                      ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-bold border border-cyan-500/20 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                  <span>Savollar Bazasi</span>
                </Link>

                {/* Lug'at (10k+) */}
                <button
                  onClick={handleOpenDictionary}
                  className="h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs xl:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-amber-600 dark:hover:text-amber-300 hover:bg-amber-500/10 transition-all cursor-pointer shrink-0"
                  title="10,000+ Akademik va Umumiy Lug'at (CEFR B1-C2 & IELTS)"
                >
                  <BookA className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Lug&apos;at</span>
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25">
                    10k+
                  </span>
                </button>

              </nav>

            </div>

            {/* 2. RIGHT SECTION: Tools + Pricing + Streak + Theme + User Profile (Equal & Balanced) */}
            <div className="flex items-center gap-2 xl:gap-2.5 flex-nowrap shrink-0">
              
              {/* Desktop Tools & Pricing Buttons */}
              <div className="hidden lg:flex items-center gap-1 xl:gap-1.5 shrink-0">
                
                {/* Vositalar Dropdown */}
                <div className="relative shrink-0" ref={toolsDropdownRef}>
                  <button
                    onClick={() => { sound.playClick(); setToolsDropdownOpen(!toolsDropdownOpen); }}
                    className={`h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs xl:text-sm font-semibold transition-all cursor-pointer ${
                      toolsDropdownOpen
                        ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`}
                    aria-expanded={toolsDropdownOpen}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <span>Vositalar</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${toolsDropdownOpen ? 'rotate-180 text-cyan-500' : 'text-slate-400'}`} />
                  </button>

                  {/* Tools Dropdown Menu */}
                  {toolsDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-2 space-y-1 animate-in fade-in slide-in-from-top-2 z-50">
                      <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Imtihon Vositalari
                      </div>

                      <button
                        onClick={handleOpenAiSpeaking}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 hover:text-cyan-600 dark:hover:text-cyan-400 transition-all text-left"
                      >
                        <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center shrink-0">
                          <BrainCircuit className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-bold block">AI Voice Speaking Partner</span>
                          <span className="text-[10px] text-slate-400 block font-normal">Real-vaqtda mikrofonda gaplashing</span>
                        </div>
                      </button>

                      <button
                        onClick={handleOpenIeltsGames}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-amber-50 dark:hover:bg-amber-950/40 hover:text-amber-600 dark:hover:text-amber-400 transition-all text-left"
                      >
                        <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                          <Gamepad2 className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-bold block">IELTS So&apos;z O&apos;yinlari Arena</span>
                          <span className="text-[10px] text-slate-400 block font-normal">Collocation &amp; Word Match trenajyori</span>
                        </div>
                      </button>

                      <button
                        onClick={handleOpenDesmos}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all text-left"
                      >
                        <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                          <Calculator className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-bold block">Desmos Kalkulyator</span>
                          <span className="text-[10px] text-slate-400 block font-normal">100% rasmiy grafik chizish vositasi</span>
                        </div>
                      </button>

                      <button
                        onClick={handleOpenFormula}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-950/40 hover:text-sky-600 dark:hover:text-sky-400 transition-all text-left"
                      >
                        <div className="w-7 h-7 rounded-lg bg-sky-500/10 text-sky-500 flex items-center justify-center shrink-0">
                          <Sparkles className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-bold block">Formulalar Varaqasi</span>
                          <span className="text-[10px] text-slate-400 block font-normal">SAT Geometriya va algebra formulalari</span>
                        </div>
                      </button>

                      <button
                        onClick={scrollToGrantCalculator}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 hover:text-purple-600 dark:hover:text-purple-400 transition-all text-left"
                      >
                        <div className="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
                          <GraduationCap className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="font-bold block">AQSH Grant Kalkulyatori</span>
                          <span className="text-[10px] text-slate-400 block font-normal">Top universitetlar grant imkoniyati</span>
                        </div>
                      </button>

                      <div className="w-full h-px bg-slate-200 dark:bg-slate-800 my-1" />

                      <button
                        onClick={handleOpenAdminModal}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-left"
                      >
                        <ShieldAlert className="w-4 h-4 text-slate-400" />
                        <span>Admin Boshqaruv &amp; Reestr</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Tariflar */}
                <button
                  onClick={scrollToPricing}
                  className="h-9 px-3 rounded-xl inline-flex items-center gap-1.5 text-xs xl:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-all shrink-0 cursor-pointer"
                >
                  <Gem className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                  <span>Tariflar</span>
                </button>

              </div>

              {/* Theme Toggle (Exact h-9 w-9, uniform baseline) */}
              <button
                onClick={handleThemeToggle}
                title={theme === 'dark' ? "Yorug' rejim (Light Mode)" : "Tungi rejim (Dark Mode)"}
                className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:text-amber-500 dark:hover:text-amber-400 transition-all shrink-0 hover:scale-105 active:scale-95 cursor-pointer"
                aria-label="Toggle Theme"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-indigo-600" />
                )}
              </button>

              {/* Streak + XP Pill (Exact h-9, balanced padding) */}
              <button
                onClick={() => {
                  sound.playClick();
                  setStreakModalOpen(true);
                }}
                title="Faol o'qish seriyasi: Streak va to'plangan XP ballar"
                className="h-9 inline-flex items-center gap-1.5 px-3 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-xs font-bold transition-all hover:scale-105 active:scale-95 shrink-0 cursor-pointer"
              >
                <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400">
                  <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
                  <span>{streak} Kun</span>
                </span>
                <span className="w-1 h-1 rounded-full bg-amber-400/60" />
                <span className="flex items-center gap-1 text-cyan-600 dark:text-cyan-400 font-mono">
                  <Zap className="w-3 h-3 text-cyan-600 fill-cyan-500" />
                  <span>{xp.toLocaleString()} XP</span>
                </span>
              </button>

              {/* User Profile Pill & Dropdown (When Logged in: Fast Dropdown; When Logged out: Crisp Login Button) */}
              {user ? (
                <div className="relative shrink-0" ref={userDropdownRef}>
                  <button
                    onClick={() => { sound.playClick(); setUserDropdownOpen(!userDropdownOpen); }}
                    className="h-9 inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100/90 dark:bg-slate-800/90 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all shrink-0 cursor-pointer"
                    title={`${user.name} profil sozlamalari`}
                  >
                    {user.role === 'teacher' ? (
                      <School className="w-3.5 h-3.5 text-amber-500" />
                    ) : (
                      <GraduationCap className="w-3.5 h-3.5 text-cyan-500" />
                    )}
                    <span className="max-w-[70px] sm:max-w-[95px] truncate">
                      {user.name.split(' ')[0]}
                    </span>
                    <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${userDropdownOpen ? 'rotate-180 text-cyan-500' : 'text-slate-400'}`} />
                  </button>

                  {/* Profile Dropdown Popover */}
                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-3 space-y-2 animate-in fade-in slide-in-from-top-2 z-50">
                      
                      {/* User Header */}
                      <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 dark:text-white truncate block">
                            {user.name}
                          </span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                            {user.role === 'teacher' ? 'Ustoz' : 'Talaba'}
                          </span>
                        </div>
                        <span className="text-[11px] text-slate-400 truncate block mt-0.5">
                          {user.email}
                        </span>
                      </div>

                      {/* Quick Links */}
                      <div className="space-y-1">
                        <button
                          onClick={() => handleOpenAuth('analytics')}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-left"
                        >
                          <BarChart3 className="w-4 h-4 text-cyan-500" />
                          <span>Shaxsiy Natijalar &amp; Tahlil</span>
                        </button>

                        <button
                          onClick={() => { setStreakModalOpen(true); setUserDropdownOpen(false); }}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-left"
                        >
                          <Zap className="w-4 h-4 text-amber-500" />
                          <span>Kunlik Reja &amp; XP ({xp.toLocaleString()})</span>
                        </button>

                        {isTeacher && (
                          <button
                            onClick={() => { setTeacherStudioOpen(true); setUserDropdownOpen(false); }}
                            className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-all text-left"
                          >
                            <PlusCircle className="w-4 h-4 text-amber-500" />
                            <span>Ustoz Test Studiyasi</span>
                          </button>
                        )}

                        <button
                          onClick={scrollToPricing}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-left"
                        >
                          <Gem className="w-4 h-4 text-purple-500" />
                          <span>Tariflar &amp; Obunalar</span>
                        </button>
                      </div>

                      <div className="w-full h-px bg-slate-200 dark:bg-slate-800 my-1" />

                      {/* Direct 1-Click Logout */}
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-all text-left"
                      >
                        <LogOut className="w-4 h-4 text-rose-500" />
                        <span>Chiqish (Log Out)</span>
                      </button>

                    </div>
                  )}
                </div>
              ) : (
                /* Login / Register Trigger Button */
                <button
                  onClick={() => handleOpenAuth('login')}
                  className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-400 hover:from-cyan-400 hover:to-sky-300 text-slate-950 font-bold text-xs shadow-sm shadow-cyan-500/20 transition-all shrink-0 hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5" />
                  <span>Kirish</span>
                </button>
              )}

              {/* Mobile Menu Trigger */}
              <div className="flex lg:hidden items-center">
                <button
                  onClick={() => { sound.playClick(); setMobileMenuOpen(!mobileMenuOpen); }}
                  className="h-9 w-9 inline-flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  aria-label="Toggle navigation menu"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>

            </div>

          </div>
        </div>

        {/* ================= MOBILE MENU DRAWER ================= */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top-2">
            
            {/* User Profile Card on Mobile */}
            {user ? (
              <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between mb-2">
                <div>
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    {user.name}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {user.role === 'teacher' ? '👨‍🏫 Ustoz' : '🎓 Talaba'} • {xp.toLocaleString()} XP
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-500/30"
                >
                  Chiqish
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleOpenAuth('login')}
                className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-500 to-sky-400 text-slate-950 flex items-center justify-center gap-2 mb-2 shadow-sm"
              >
                <User className="w-4 h-4" />
                <span>Kirish / Ro&apos;yxatdan O&apos;tish</span>
              </button>
            )}

            {/* Mobile Nav Links */}
            <Link
              href="/"
              onClick={handleNavClick}
              className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Asosiy Sahifa
            </Link>

            <Link
              href="/tests"
              onClick={handleNavClick}
              className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              5,000+ Mock Testlar (Bluebook)
            </Link>

            <button
              onClick={scrollToIelts}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
            >
              <span>IELTS 4 Skills Hub</span>
              <Headphones className="w-4 h-4 text-emerald-500" />
            </button>

            <Link
              href="/questions"
              onClick={handleNavClick}
              className="block px-3 py-2 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Savollar Bazasi &amp; Mavzular
            </Link>

            <button
              onClick={handleOpenDictionary}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 border border-amber-500/20 hover:bg-amber-100 dark:hover:bg-amber-500/20 flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <BookA className="w-4 h-4 text-amber-500" />
                <span>10,000+ Lug&apos;at (CEFR A1–C2)</span>
              </div>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={handleOpenAiSpeaking}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-cyan-600 dark:text-cyan-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
            >
              <span>AI Voice Speaking Partner</span>
              <BrainCircuit className="w-4 h-4 text-cyan-500" />
            </button>

            <button
              onClick={handleOpenIeltsGames}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-amber-600 dark:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
            >
              <span>IELTS O&apos;yinlar Arena</span>
              <Gamepad2 className="w-4 h-4 text-amber-500" />
            </button>

            <button
              onClick={handleOpenDesmos}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
            >
              <span>Desmos Grafik Kalkulyator</span>
              <Calculator className="w-4 h-4 text-emerald-500" />
            </button>

            <button
              onClick={handleOpenFormula}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-sky-600 dark:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
            >
              <span>Formulalar Varaqasi</span>
              <Sparkles className="w-4 h-4 text-sky-500" />
            </button>

            <button
              onClick={scrollToPricing}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
            >
              <span>Tariflar &amp; Obunalar</span>
              <Gem className="w-4 h-4 text-purple-500" />
            </button>

            <button
              onClick={() => handleOpenAuth('analytics')}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-bold text-cyan-600 dark:text-cyan-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between"
            >
              <span>Shaxsiy Natijalar &amp; Tahlil</span>
              <BarChart3 className="w-4 h-4" />
            </button>
          </div>
        )}
      </header>

      {/* ================= MODALS ================= */}
      <StreakModal
        isOpen={streakModalOpen}
        onClose={() => setStreakModalOpen(false)}
        onOpenPricing={scrollToPricing}
      />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        defaultTab={authDefaultTab}
      />

      <TeacherStudioModal
        isOpen={teacherStudioOpen}
        onClose={() => setTeacherStudioOpen(false)}
      />

      <AiSpeakingPartnerModal
        isOpen={speakingAiOpen}
        onClose={() => setSpeakingAiOpen(false)}
      />

      <IeltsGameModal
        isOpen={ieltsGamesOpen}
        onClose={() => setIeltsGamesOpen(false)}
      />

      <AdminModal
        isOpen={adminModalOpen}
        onClose={() => setAdminModalOpen(false)}
      />

      <DictionaryModal
        isOpen={dictModalInternalOpen}
        onClose={() => setDictModalInternalOpen(false)}
      />

      <DesmosModal
        isOpen={desmosInternalOpen}
        onClose={() => setDesmosInternalOpen(false)}
      />

      <FormulaSheetModal
        isOpen={formulaInternalOpen}
        onClose={() => setFormulaInternalOpen(false)}
      />
    </>
  );
}
