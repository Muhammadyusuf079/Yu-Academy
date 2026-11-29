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

  const scrollToShadowing = () => {
    sound.playClick();
    setToolsDropdownOpen(false);
    setMobileMenuOpen(false);
    const el = document.getElementById('shadowing-studio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.location.href = '/#shadowing-studio';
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-18 gap-4 lg:gap-8 flex-nowrap whitespace-nowrap">
            
            {/* 1. LEFT ZONE: Prominent Brand Logo + Primary Study Navigation (Balanced Visual Weight) */}
            <div className="flex items-center gap-3 sm:gap-4 xl:gap-6 shrink-0 min-w-0">
              
              {/* Brand Logo & Title */}
              <Link 
                href="/" 
                onClick={handleNavClick}
                className="flex items-center focus:outline-none shrink-0 cursor-pointer"
                title="YU Academy 2026 Asosiy Sahifa"
              >
                <YuLogo size="md" />
              </Link>

              {/* Vertical divider */}
              <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden xl:block shrink-0" />

              {/* Core Learning Navigation Tabs (Directly on the left with the brand) */}
              <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5 p-1 rounded-2xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200/60 dark:border-slate-800/60 shrink-0">
                
                {/* Asosiy */}
                <Link
                  href="/"
                  onClick={handleNavClick}
                  className={`h-9 px-2.5 xl:px-3 rounded-xl inline-flex items-center justify-center text-xs xl:text-sm font-semibold transition-all ${
                    pathname === '/'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Asosiy
                </Link>

                {/* Mock Testlar */}
                <Link
                  href="/tests"
                  onClick={handleNavClick}
                  className={`h-9 px-2.5 xl:px-3 rounded-xl inline-flex items-center gap-1.5 text-xs xl:text-sm font-semibold transition-all ${
                    pathname === '/tests'
                      ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 font-bold shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Award className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                  <span>Mock Testlar</span>
                </Link>

                {/* Savollar Bazasi */}
                <Link
                  href="/questions"
                  onClick={handleNavClick}
                  className={`h-9 px-2.5 xl:px-3 rounded-xl inline-flex items-center gap-1.5 text-xs xl:text-sm font-semibold transition-all ${
                    pathname === '/questions'
                      ? 'bg-white dark:bg-slate-800 text-cyan-600 dark:text-cyan-400 font-bold shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                  <span>Savollar</span>
                </Link>

                {/* Shadowing Studio (Multfilmlar & Ovozli Trenajyor) */}
                <button
                  onClick={scrollToShadowing}
                  className="h-9 px-2.5 xl:px-3 rounded-xl inline-flex items-center gap-1.5 text-xs xl:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all cursor-pointer"
                  title="Multfilmlar & IELTS Shadowing Studio"
                >
                  <Mic className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Shadowing</span>
                </button>

                {/* Lug'at */}
                <button
                  onClick={handleOpenDictionary}
                  className="h-9 px-2.5 xl:px-3 rounded-xl inline-flex items-center gap-1.5 text-xs xl:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-300 transition-all cursor-pointer"
                  title="10,000+ Lug'at (CEFR A1–C2)"
                >
                  <BookA className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Lug&apos;at</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-bold">
                    10k+
                  </span>
                </button>

              </nav>

            </div>

            {/* 2. RIGHT ZONE: Tools + Pricing + Streak + Theme + User Profile (Equal & Balanced Visual Weight) */}
            <div className="flex items-center gap-1.5 sm:gap-2 xl:gap-2.5 flex-nowrap shrink-0">
              
              {/* Vositalar Dropdown (Desktop) */}
              <div className="hidden lg:block relative shrink-0" ref={toolsDropdownRef}>
                <button
                  onClick={() => { sound.playClick(); setToolsDropdownOpen(!toolsDropdownOpen); }}
                  className={`h-9 px-2.5 xl:px-3 rounded-xl inline-flex items-center gap-1.5 text-xs xl:text-sm font-semibold border transition-all cursor-pointer ${
                    toolsDropdownOpen
                      ? 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                  aria-expanded={toolsDropdownOpen}
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Vositalar</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${toolsDropdownOpen ? 'rotate-180 text-cyan-500' : 'text-slate-400'}`} />
                </button>

                {/* Vositalar Dropdown Menu (Categorized & Easy to use) */}
                {toolsDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-2.5 space-y-1.5 animate-in fade-in slide-in-from-top-2 z-50">
                    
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
                      onClick={scrollToShadowing}
                      className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-purple-50 dark:hover:bg-purple-950/40 hover:text-purple-600 dark:hover:text-purple-400 transition-all text-left cursor-pointer"
                    >
                      <Mic className="w-4 h-4 text-purple-500 shrink-0" />
                      <div>
                        <span className="font-bold block">IELTS Shadowing Studio</span>
                        <span className="text-[10px] text-slate-400 block font-normal">Ona tili talaffuzi va so&apos;z tahlili</span>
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

                    <div className="w-full h-px bg-slate-100 dark:bg-slate-800 my-1" />

                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 block">
                      Digital SAT &amp; Matematika
                    </span>

                    <button
                      onClick={handleOpenDesmos}
                      className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all text-left cursor-pointer"
                    >
                      <Calculator className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div>
                        <span className="font-bold block">Desmos Kalkulyator</span>
                        <span className="text-[10px] text-slate-400 block font-normal">100% rasmiy grafik chizish</span>
                      </div>
                    </button>

                    <button
                      onClick={handleOpenFormula}
                      className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-sky-950/40 hover:text-sky-600 dark:hover:text-sky-400 transition-all text-left cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4 text-sky-500 shrink-0" />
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
                      onClick={handleOpenAdminModal}
                      className="w-full flex items-center gap-2.5 p-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-left cursor-pointer"
                    >
                      <ShieldAlert className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>Admin Boshqaruv &amp; Reestr</span>
                    </button>

                  </div>
                )}
              </div>

              {/* Tariflar (Desktop) */}
              <button
                onClick={scrollToPricing}
                className="hidden lg:inline-flex h-9 px-2.5 xl:px-3 rounded-xl items-center gap-1.5 text-xs xl:text-sm font-semibold border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-300 hover:bg-purple-500/10 transition-all cursor-pointer shrink-0"
              >
                <Gem className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                <span>Tariflar</span>
              </button>

              {/* Daily Streak + XP Pill */}
              <button
                onClick={() => {
                  sound.playClick();
                  setStreakModalOpen(true);
                }}
                title="Faol o'qish seriyasi: Kunlik Streak va XP"
                className="h-9 px-2.5 sm:px-3 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-xs font-bold transition-all hover:scale-[1.02] active:scale-[0.98] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Flame className="w-4 h-4 fill-amber-500 text-amber-600 shrink-0" />
                <span className="text-amber-700 dark:text-amber-300 font-extrabold">{streak}K</span>
                <span className="hidden sm:inline-block w-1 h-1 rounded-full bg-amber-400/60" />
                <span className="hidden sm:inline-flex items-center gap-0.5 text-cyan-600 dark:text-cyan-400 font-mono">
                  <Zap className="w-3 h-3 text-cyan-600 fill-cyan-500 shrink-0" />
                  <span>{xp.toLocaleString()}</span>
                </span>
              </button>

              {/* Theme Toggle Button */}
              <button
                onClick={handleThemeToggle}
                title={theme === 'dark' ? "Yorug' rejim (Light Mode)" : "Tungi rejim (Dark Mode)"}
                className="h-9 w-9 inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-amber-500 dark:hover:text-amber-400 transition-all hover:scale-[1.04] active:scale-[0.96] cursor-pointer shrink-0"
                aria-label="Toggle Theme"
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-indigo-600" />
                )}
              </button>

              {/* User Account / Profile Button */}
              {user ? (
                <div className="relative shrink-0" ref={userDropdownRef}>
                  <button
                    onClick={() => { sound.playClick(); setUserDropdownOpen(!userDropdownOpen); }}
                    className="h-9 inline-flex items-center gap-1.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer shrink-0"
                    title={`${user.name} profil sozlamalari`}
                  >
                    {user.role === 'teacher' ? (
                      <School className="w-4 h-4 text-amber-500 shrink-0" />
                    ) : (
                      <GraduationCap className="w-4 h-4 text-cyan-500 shrink-0" />
                    )}
                    <span className="max-w-[75px] sm:max-w-[100px] truncate font-semibold">
                      {user.name.split(' ')[0]}
                    </span>
                    <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${userDropdownOpen ? 'rotate-180 text-cyan-500' : 'text-slate-400'}`} />
                  </button>

                  {/* Profile Dropdown Popover */}
                  {userDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-3 space-y-2 animate-in fade-in slide-in-from-top-2 z-50">
                      
                      {/* User Header */}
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

                      {/* Action Links */}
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

                      {/* Chiqish (Logout) */}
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
                /* Crisp Login Button */
                <button
                  onClick={() => handleOpenAuth('login')}
                  className="h-9 inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-gradient-to-r from-cyan-400 via-sky-300 to-cyan-300 hover:brightness-110 text-slate-950 font-bold text-xs shadow-md shadow-cyan-500/20 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer shrink-0"
                >
                  <User className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                  <span>Kirish</span>
                </button>
              )}

              {/* Mobile Menu Trigger (Hamburger) */}
              <div className="flex lg:hidden items-center shrink-0">
                <button
                  onClick={() => { sound.playClick(); setMobileMenuOpen(!mobileMenuOpen); }}
                  className="h-9 w-9 inline-flex items-center justify-center rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="Toggle navigation menu"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>

            </div>

          </div>
        </div>

        {/* ================= MOBILE MENU DRAWER (PROFESSIONAL & EASY TO USE) ================= */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 pt-3 pb-8 space-y-4 animate-in slide-in-from-top-2 max-h-[82vh] overflow-y-auto">
            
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
              <button
                onClick={() => handleOpenAuth('login')}
                className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-gradient-to-r from-cyan-400 via-sky-300 to-cyan-300 text-slate-950 flex items-center justify-center gap-2 shadow-md cursor-pointer"
              >
                <User className="w-4 h-4" />
                <span>Tizimga Kirish / Ro&apos;yxatdan O&apos;tish</span>
              </button>
            )}

            {/* Categorized Mobile Navigation */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 block mb-1">
                Asosiy Bo&apos;limlar
              </span>

              <Link
                href="/"
                onClick={handleNavClick}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span>Asosiy Sahifa</span>
                <ChevronDown className="w-4 h-4 -rotate-90 text-slate-400" />
              </Link>

              <Link
                href="/tests"
                onClick={handleNavClick}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-sky-500" />
                  <span>5,000+ Mock Testlar (SAT &amp; IELTS)</span>
                </div>
                <ChevronDown className="w-4 h-4 -rotate-90 text-slate-400" />
              </Link>

              <button
                onClick={scrollToIelts}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
              >
                <div className="flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-emerald-500" />
                  <span>IELTS 4 Skills Hub</span>
                </div>
                <ChevronDown className="w-4 h-4 -rotate-90 text-slate-400" />
              </button>

              <Link
                href="/questions"
                onClick={handleNavClick}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-cyan-500" />
                  <span>Savollar Bazasi &amp; Mavzular</span>
                </div>
                <ChevronDown className="w-4 h-4 -rotate-90 text-slate-400" />
              </Link>

              <button
                onClick={handleOpenDictionary}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-amber-700 dark:text-amber-300 bg-amber-500/10 border border-amber-500/20 text-left"
              >
                <div className="flex items-center gap-2">
                  <BookA className="w-4 h-4 text-amber-500" />
                  <span>10,000+ Lug&apos;at (CEFR A1–C2)</span>
                </div>
                <span className="text-xs font-mono font-bold">10k+</span>
              </button>

              <button
                onClick={scrollToPricing}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-left"
              >
                <div className="flex items-center gap-2">
                  <Gem className="w-4 h-4 text-purple-500" />
                  <span>Tariflar &amp; Obunalar</span>
                </div>
                <ChevronDown className="w-4 h-4 -rotate-90 text-slate-400" />
              </button>
            </div>

            {/* Section 2: Interactive Tools on Mobile */}
            <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-slate-800">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 block mb-1">
                Interaktiv Vositalar
              </span>

              <button
                onClick={handleOpenAiSpeaking}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-50 dark:hover:bg-cyan-950/40 text-left"
              >
                <div className="flex items-center gap-2">
                  <BrainCircuit className="w-4 h-4 text-cyan-500" />
                  <span>AI Voice Speaking Partner</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={scrollToShadowing}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 text-left"
              >
                <div className="flex items-center gap-2">
                  <Mic className="w-4 h-4 text-purple-500" />
                  <span>IELTS Shadowing Studio</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={handleOpenDesmos}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-left"
              >
                <div className="flex items-center gap-2">
                  <Calculator className="w-4 h-4 text-emerald-500" />
                  <span>Desmos Grafik Kalkulyator</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={handleOpenFormula}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 text-left"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-sky-500" />
                  <span>Formulalar Varaqasi</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={scrollToGrantCalculator}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-left"
              >
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-blue-500" />
                  <span>Xalqaro Grant Kompasi</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={handleOpenIeltsGames}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 text-left"
              >
                <div className="flex items-center gap-2">
                  <Gamepad2 className="w-4 h-4 text-amber-500" />
                  <span>IELTS O&apos;yinlar Arena</span>
                </div>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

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
