'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import {
  X,
  UserCheck,
  Sparkles,
  GraduationCap,
  School,
  ArrowRight,
  ShieldCheck,
  LogIn,
  BarChart3,
  Award,
  Zap,
  TrendingUp,
  Clock,
  CheckCircle2,
  Calendar,
  LogOut,
  Mic,
  RotateCcw,
  Layers,
  ChevronRight,
} from 'lucide-react';
import { useAuth, UserProfile } from '@/lib/auth-store';
import { readPracticeHistory } from '@/lib/practice-history';
import { useGamification } from '@/lib/xp-store';
import { sound } from '@/lib/sound';
import confetti from 'canvas-confetti';

const AccountForm = dynamic(() => import('./AccountForm'), {
  ssr: false,
  loading: () => <p role="status" className="text-sm">Akkaunt oynasi yuklanmoqda…</p>,
});

interface CompletedTestRecord {
  id: string;
  testId: string;
  title: string;
  exam: 'SAT' | 'IELTS' | 'CEFR' | 'TOEFL';
  scoreDisplay: string;
  percentage: number;
  correct: number;
  total: number;
  date: string;
}

interface ShadowingRecord {
  id: string;
  phraseText: string;
  score: number;
  category: string;
  level: string;
  date: string;
}

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'login' | 'register' | 'analytics';
  defaultRole?: 'student' | 'teacher';
}

export default function AuthModal({
  isOpen,
  onClose,
  defaultTab = 'register',
}: AuthModalProps) {
  const { user, login, logout, canSignIn, isLoaded, signInError } = useAuth();
  const { xp, streak } = useGamification();

  const [tab, setTab] = useState<'login' | 'register' | 'analytics'>(user ? 'analytics' : defaultTab);
  const [analyticsSubTab, setAnalyticsSubTab] = useState<'tests' | 'shadowing'>('tests');
  const [testHistory, setTestHistory] = useState<CompletedTestRecord[]>([]);
  const [shadowingHistory, setShadowingHistory] = useState<ShadowingRecord[]>([]);

  // Guarantee tab switches to analytics when logged in user opens modal
  useEffect(() => {
    if (isOpen) {
      if (user) {
        setTab('analytics');
      } else {
        setTab(defaultTab === 'analytics' ? 'register' : defaultTab);
      }
    }
  }, [isOpen, user, defaultTab]);

  // Escape key closes modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Load dynamic test & shadowing records from localStorage
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const loadRecords = () => {
      setTestHistory(readPracticeHistory<CompletedTestRecord>('test'));
      setShadowingHistory(readPracticeHistory<ShadowingRecord>('shadowing'));

    };

    loadRecords();

    const handleTestSync = (e: any) => {
      if (e.detail && Array.isArray(e.detail)) setTestHistory(e.detail);
    };
    const handleShadowingSync = (e: any) => {
      if (e.detail && Array.isArray(e.detail)) setShadowingHistory(e.detail);
    };

    window.addEventListener('yu_test_history_updated', handleTestSync);
    window.addEventListener('yu_shadowing_updated', handleShadowingSync);
    return () => {
      window.removeEventListener('yu_test_history_updated', handleTestSync);
      window.removeEventListener('yu_shadowing_updated', handleShadowingSync);
    };
  }, [isOpen, user?.id]);

  if (!isOpen) return null;

  // Dynamic statistics calculations
  const totalTests = testHistory.length;
  const avgAccuracy = totalTests > 0
    ? Math.round(testHistory.reduce((acc, t) => acc + (t.percentage || 0), 0) / totalTests)
    : 0;

  const satTests = testHistory.filter((test) => test.exam === 'SAT');
  const ieltsTests = testHistory.filter((test) => test.exam === 'IELTS');
  const accuracy = (records: CompletedTestRecord[]) => records.length
    ? `${Math.round(records.reduce((sum, test) => sum + (test.percentage || 0), 0) / records.length)}%`
    : '—';

  const totalShadowing = shadowingHistory.length;
  const avgShadowingScore = totalShadowing > 0
    ? Math.round(shadowingHistory.reduce((acc, s) => acc + (s.score || 0), 0) / totalShadowing)
    : 0;

  const handleDemoLogin = (selectedRole: 'student' | 'teacher') => {
    sound.playClick();
    const demoUser: UserProfile = {
      id: 'yu-demo-' + (selectedRole === 'teacher' ? 't1' : 's1'),
      name: selectedRole === 'teacher' ? 'Ustoz Jasur Aliyev' : 'Shohruh Bekmirzayev',
      email: selectedRole === 'teacher' ? 'teacher@yuacademy.uz' : 'student@yuacademy.uz',
      role: selectedRole,
      subject: selectedRole === 'teacher' ? 'Digital SAT Math & IELTS' : undefined,
      institution: selectedRole === 'teacher' ? 'Prezident Maktabi / Yu Academy' : 'Toshkent',
      targetExam: 'BOTH',
      targetScore: '1550 SAT / 8.5 IELTS',
      xp: selectedRole === 'teacher' ? 9800 : 3450,
      joinedDate: '2026-yil',
    };

    login(demoUser);
    try {
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 } });
    } catch {}
    setTab('analytics');
  };

  return (
    <div 
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          sound.playClick();
          onClose();
        }
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-2xl sm:max-w-3xl max-h-[92vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden transition-all">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                {user ? "Foydalanuvchi Profili va Akkaunt Tahlili" : "Platformaga Kirish & Ro'yxatdan O'tish"}
                <span className="text-[10px] font-bold uppercase bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-500/30">
                  EdTech 2026
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                YU Academy Digital SAT va IELTS Shaxsiy Rivojlanish Kabineti
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => { sound.playClick(); onClose(); }}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Yopish (Platformaga qaytish)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-6 pt-3 bg-white dark:bg-slate-900 gap-3 overflow-x-auto whitespace-nowrap">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => { sound.playClick(); setTab('analytics'); }}
                className={`pb-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-1.5 transition-all ${
                  tab === 'analytics'
                    ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400'
                    : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Akkaunt Tahlili &amp; Natijalarim</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => { sound.playClick(); setTab('login'); }}
                className={`pb-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-1.5 transition-all ${
                  tab === 'login'
                    ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400'
                    : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <LogIn className="w-4 h-4" />
                <span>Tizimga Kirish</span>
              </button>
              <button
                type="button"
                onClick={() => { sound.playClick(); setTab('register'); }}
                className={`pb-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-1.5 transition-all ${
                  tab === 'register'
                    ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400'
                    : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <UserCheck className="w-4 h-4" />
                <span>Yangi Ro&apos;yxatdan O&apos;tish</span>
              </button>
            </>
          )}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {tab === 'analytics' && user ? (
            /* AKKAUNT TAHLILI DASHBOARD */
            <div className="space-y-6 animate-in fade-in">
              
              {/* Profile Card Summary */}
              <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6 shadow-sm">
                <div className="flex items-center gap-4 text-center sm:text-left">
                  <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-cyan-400 via-sky-500 to-blue-600 text-white font-black text-3xl flex items-center justify-center shadow-xl shadow-cyan-500/20">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 justify-center sm:justify-start">
                      <h4 className="text-xl font-black text-slate-900 dark:text-white">
                        {user.name}
                      </h4>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30">
                        {user.role === 'teacher' ? '👨‍🏫 Ustoz' : '🎓 O\'quvchi'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                      {user.email}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        A&apos;zolik: {user.joinedDate || '2026-yil'}
                      </span>
                      <span>•</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                        Faol Status
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    sound.playClick();
                    logout();
                    setTab('login');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 flex items-center gap-1.5 transition-all shrink-0 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Akkauntdan Chiqish</span>
                </button>
              </div>

              {/* 4 Dynamic Metric Stats Grid (Based on Real Test & Shadowing Records) */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center shadow-sm hover:border-cyan-500/50 transition-all">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">Topshirilgan Testlar</span>
                  <span className="text-2xl sm:text-3xl font-black text-cyan-600 dark:text-cyan-400 font-mono">
                    {totalTests} ta
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">Jami 6,200+ testdan</span>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center shadow-sm hover:border-emerald-500/50 transition-all">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">O&apos;rtacha Aniqlik</span>
                  <span className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
                    {avgAccuracy}%
                  </span>
                  <span className="text-[10px] text-emerald-500 block mt-0.5">
                    {avgAccuracy >= 85 ? "Yuqori samaradorlik" : avgAccuracy >= 65 ? "Yaxshi ko'rsatkich" : "O'sish talab etiladi"}
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center shadow-sm hover:border-amber-500/50 transition-all">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">SAT aniqligi</span>
                  <span className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400 font-mono">
                    {accuracy(satTests)}
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    {satTests.length > 0 ? `${satTests.length} ta test asosida` : "Mashq bajarilmagan"}
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-center shadow-sm hover:border-purple-500/50 transition-all">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">IELTS aniqligi</span>
                  <span className="text-2xl sm:text-3xl font-black text-purple-600 dark:text-purple-400 font-mono">
                    {accuracy(ieltsTests)}
                  </span>
                  <span className="text-[10px] text-slate-500 block mt-0.5">
                    {totalShadowing > 0 ? `Shadowing: ${avgShadowingScore}% aniqlik` : "Talaffuz mashqi bajarilmagan"}
                  </span>
                </div>
              </div>

              {/* Sub-Tabs: Test History vs Shadowing Results */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => { sound.playClick(); setAnalyticsSubTab('tests'); }}
                      className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 ${
                        analyticsSubTab === 'tests'
                          ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Topshirilgan Testlar ({totalTests})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => { sound.playClick(); setAnalyticsSubTab('shadowing'); }}
                      className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 ${
                        analyticsSubTab === 'shadowing'
                          ? 'bg-purple-500 text-white shadow-md shadow-purple-500/20'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Mic className="w-3.5 h-3.5" />
                      <span>IELTS Shadowing Natijalari ({totalShadowing})</span>
                    </button>
                  </div>

                  {analyticsSubTab === 'tests' ? (
                    <Link
                      href="/tests"
                      onClick={() => { sound.playClick(); onClose(); }}
                      className="text-xs font-bold text-cyan-600 dark:text-cyan-400 hover:underline flex items-center gap-1"
                    >
                      <span>Yangi Test Boshlash</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <a
                      href="#shadowing-studio"
                      onClick={() => { sound.playClick(); onClose(); }}
                      className="text-xs font-bold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
                    >
                      <span>Shadowing Studiyasi</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {/* Sub-tab 1: Completed Test History */}
                {analyticsSubTab === 'tests' && (
                  <div className="space-y-3">
                    {testHistory.length === 0 ? (
                      <div className="p-8 text-center bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                        <Layers className="w-8 h-8 text-slate-400 mx-auto" />
                        <h5 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                          Siz hali imtihon topshirmagansiz
                        </h5>
                        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                          6,200+ ta Digital SAT, IELTS, CEFR va TOEFL rasmiy simulator testlarimizdan birini tanlang va natijangizni shu yerda tahlil qiling.
                        </p>
                        <Link
                          href="/tests"
                          onClick={() => { sound.playClick(); onClose(); }}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-cyan-500 text-slate-950 hover:brightness-110 shadow-md shadow-cyan-500/20 transition-all"
                        >
                          <Zap className="w-3.5 h-3.5" />
                          <span>Birinchi Testni Boshlash</span>
                        </Link>
                      </div>
                    ) : (
                      testHistory.map((test) => (
                        <div
                          key={test.id}
                          className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 transition-all hover:border-slate-300 dark:hover:border-slate-700 shadow-sm"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                                test.exam === 'SAT'
                                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30'
                                  : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                              }`}>
                                {test.exam}
                              </span>
                              <b className="text-sm font-bold text-slate-900 dark:text-white">
                                {test.title}
                              </b>
                            </div>
                            <span className="text-[11px] text-slate-400 block">
                              {test.date} {test.total ? `• ${test.correct}/${test.total} to'g'ri javob` : ''}
                            </span>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="font-mono font-black text-cyan-600 dark:text-cyan-400 text-base sm:text-lg block">
                              {test.scoreDisplay}
                            </span>
                            <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                              {test.percentage}% aniqlik
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Sub-tab 2: Shadowing Pronunciation Practice Records */}
                {analyticsSubTab === 'shadowing' && (
                  <div className="space-y-3">
                    {shadowingHistory.length === 0 ? (
                      <div className="p-8 text-center bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
                        <Mic className="w-8 h-8 text-purple-400 mx-auto" />
                        <h5 className="text-sm font-bold text-slate-700 dark:text-slate-300">
                          Siz hali IELTS Shadowing mashqini bajarmadingiz
                        </h5>
                        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                          110+ ta ilmiy gaplarni ona tili diktori orqasidan mikrofonda takrorlang va sun&apos;iy intellekt talaffuzingizni so&apos;zma-so&apos;z tahlil qiladi.
                        </p>
                        <a
                          href="#shadowing-studio"
                          onClick={() => { sound.playClick(); onClose(); }}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-purple-500 text-white hover:brightness-110 shadow-md shadow-purple-500/20 transition-all"
                        >
                          <Mic className="w-3.5 h-3.5" />
                          <span>Shadowing Studiyasiga O&apos;tish</span>
                        </a>
                      </div>
                    ) : (
                      shadowingHistory.map((sh) => (
                        <div
                          key={sh.id}
                          className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 transition-all hover:border-slate-300 dark:hover:border-slate-700 shadow-sm"
                        >
                          <div className="space-y-1 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30">
                                {sh.category || 'IELTS Speaking'}
                              </span>
                              <span className="text-[10px] font-bold text-amber-500 font-mono">
                                {sh.level || 'Mashq'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-700 dark:text-slate-200 font-medium italic line-clamp-2">
                              &ldquo;{sh.phraseText}&rdquo;
                            </p>
                            <span className="text-[10px] text-slate-400 block">
                              {sh.date}
                            </span>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="font-mono font-black text-purple-600 dark:text-purple-400 text-base sm:text-lg block">
                              {sh.score}%
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                              sh.score >= 80
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                            }`}>
                              {sh.score >= 80 ? "A'lo talaffuz" : "Yaxshi natija"}
                            </span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Topic Mastery Progress Bars */}
              <div className="p-6 rounded-3xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-cyan-500" />
                    <span>Mavzular Bo&apos;yicha O&apos;zlashtirish Darajasi:</span>
                  </h4>
                  <span className="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400">
                    Batafsil Tahlil
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <div className="flex justify-between font-semibold mb-1">
                      <span className="text-slate-700 dark:text-slate-300">Digital SAT Math: Algebra &amp; Chiziqli Tizimlar</span>
                      <span className="font-mono text-cyan-600 dark:text-cyan-400">{avgAccuracy}%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div className="h-full bg-cyan-500 rounded-full transition-all duration-500" style={{ width: `${avgAccuracy}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-semibold mb-1">
                      <span className="text-slate-700 dark:text-slate-300">IELTS Speaking AI &amp; Shadowing Ravonligi</span>
                      <span className="font-mono text-purple-600 dark:text-purple-400">
                        {totalShadowing > 0 ? `${avgShadowingScore}% aniqlik` : '—'}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                      <div className="h-full bg-purple-500 rounded-full transition-all duration-500" style={{ width: `${avgShadowingScore}%` }} />
                    </div>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            /* LOGIN & REGISTRATION FORMS */
            <div className="space-y-5 animate-in fade-in">
              {signInError && <p role="alert" className="text-sm text-rose-700 dark:text-rose-300">{signInError}</p>}
              {canSignIn && !signInError ? (
                <AccountForm key={tab} mode={tab === 'login' ? 'login' : 'register'} />
              ) : (
                !signInError && <p role="status" className="text-sm text-slate-600 dark:text-slate-300">
                  {isLoaded ? 'Email orqali ro‘yxatdan o‘tish hali yoqilmagan. Hozircha demo mashqlarni sinashingiz mumkin.' : 'Kirish imkoniyatlari yuklanmoqda…'}
                </p>
              )}

              <details className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <summary className="cursor-pointer text-sm text-slate-600 dark:text-slate-300">
                  Akkauntsiz demo mashqlarni sinash
                </summary>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('teacher')}
                    className="py-2.5 px-3 rounded-2xl text-xs font-bold bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30 transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <School className="w-4 h-4" />
                    <span>Ustoz Demo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoLogin('student')}
                    className="py-2.5 px-3 rounded-2xl text-xs font-bold bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-700 dark:text-cyan-400 border border-cyan-500/30 transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>O&apos;quvchi Demo</span>
                  </button>
                </div>
              </details>
            </div>
          )}
        </div>

        {/* Footer with Prominent Exit / Close Button */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-850 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
            💡 Shaxsiy natijalaringiz va tahlillaringiz avtomatik saqlanadi.
          </span>
          <button
            onClick={() => { sound.playClick(); onClose(); }}
            className="w-full sm:w-auto px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer ml-auto"
            title="Platformaga qaytish"
          >
            <LogOut className="w-4 h-4 rotate-180" />
            <span>Tahlildan Chiqish / Platformaga Qaytish</span>
          </button>
        </div>

      </div>
    </div>
  );
}
