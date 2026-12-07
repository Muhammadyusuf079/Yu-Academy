'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldAlert,
  Users,
  BookOpen,
  Settings,
  Plus,
  Trash2,
  CheckCircle2,
  BarChart3,
  Database,
  Lock,
  Unlock,
  Search,
  KeyRound,
  Trophy,
  Mic,
  Activity,
} from 'lucide-react';
import { sound } from '@/lib/sound';
import confetti from 'canvas-confetti';
import type { PlatformTelemetryState } from '@/lib/platform-telemetry';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ADMIN_SESSION_KEY = 'yu_admin_session_code';

export default function AdminModal({ isOpen, onClose }: AdminModalProps) {
  const [accessCode, setAccessCode] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);

  const [telemetry, setTelemetry] = useState<PlatformTelemetryState | null>(null);
  const [localTests, setLocalTests] = useState<any[]>([]);
  const [localUsers, setLocalUsers] = useState<any[]>([]);
  const [localShadowingCount, setLocalShadowingCount] = useState(0);

  const [activeTab, setActiveTab] = useState<'stats' | 'tests' | 'users' | 'settings'>('stats');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'teacher'>('all');

  const [testPackages, setTestPackages] = useState([
    { id: 'pkg-1', name: 'Digital SAT Official Bluebook Mock 2026 #1', questionsCount: 44, status: 'Active', category: 'SAT Math Extreme' },
    { id: 'pkg-2', name: 'Digital SAT Reading & Writing Hard Module 2', questionsCount: 54, status: 'Active', category: 'SAT RW Hard' },
    { id: 'pkg-3', name: 'Cambridge IELTS 19 Academic Reading Band 9', questionsCount: 40, status: 'Active', category: 'IELTS Reading' },
    { id: 'pkg-4', name: 'Cambridge IELTS 19 Hard Listening Distractor Sim', questionsCount: 40, status: 'Active', category: 'IELTS Listening' },
    { id: 'pkg-5', name: 'IELTS Writing Task 1 & 2 Band 9 Precision Drill', questionsCount: 15, status: 'Active', category: 'IELTS Writing' },
  ]);

  const [newPkgName, setNewPkgName] = useState('');
  const [newPkgCategory, setNewPkgCategory] = useState('SAT Math Extreme');
  const [alertMsg, setAlertMsg] = useState<string | null>(null);

  const verifyWithServer = async (codeToVerify: string, silent = false) => {
    if (!codeToVerify.trim()) return;
    setIsChecking(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: codeToVerify.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.authorized) {
        setIsAuthorized(false);
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
        if (!silent) {
          sound.playError();
          setAuthError(data.error || "Admin kodi noto'g'ri! Kirish rad etildi.");
        }
      } else {
        setIsAuthorized(true);
        setTelemetry(data.stats);
        sessionStorage.setItem(ADMIN_SESSION_KEY, codeToVerify.trim());
        if (!silent) sound.playSuccess();
      }
    } catch {
      if (!silent) {
        sound.playError();
        setAuthError("Server bilan bog'lanishda xatolik yuz berdi.");
      }
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    // Collect local registered & active user records and push any unsynced entries to server telemetry
    let mergedLocal: any[] = [];
    try {
      const tRaw = localStorage.getItem('yu_test_history');
      if (tRaw) setLocalTests(JSON.parse(tRaw));
      const uRaw = localStorage.getItem('yu_registered_users');
      const parsedUsers = uRaw ? JSON.parse(uRaw) : [];
      const activeAuthRaw = localStorage.getItem('yu_auth_user');
      const activeAuth = activeAuthRaw ? JSON.parse(activeAuthRaw) : null;
      const byEmail = new Map<string, any>();
      if (Array.isArray(parsedUsers)) {
        parsedUsers.forEach((u) => {
          if (u?.email) byEmail.set(u.email.toLowerCase(), u);
        });
      }
      if (activeAuth?.email && !byEmail.has(activeAuth.email.toLowerCase())) {
        byEmail.set(activeAuth.email.toLowerCase(), activeAuth);
      }
      mergedLocal = Array.from(byEmail.values());
      setLocalUsers(mergedLocal);
      const sRaw = localStorage.getItem('yu_shadowing_history');
      if (sRaw) setLocalShadowingCount(JSON.parse(sRaw).length || 0);
    } catch {}

    const syncLocalAndVerify = async () => {
      for (const u of mergedLocal) {
        try {
          await fetch('/api/analytics', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'new_student',
              id: u.id,
              name: u.name,
              email: u.email,
              role: u.role,
              targetExam: u.targetExam,
              xp: u.xp,
            }),
          });
        } catch {}
      }
      const savedCode = typeof window !== 'undefined' ? sessionStorage.getItem(ADMIN_SESSION_KEY) : null;
      if (savedCode) {
        verifyWithServer(savedCode, true);
      } else {
        setIsAuthorized(false);
      }
    };

    syncLocalAndVerify();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    verifyWithServer(accessCode, false);
  };

  const handleLockAdmin = () => {
    sound.playClick();
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    setIsAuthorized(false);
    setTelemetry(null);
    setAccessCode('');
    setAuthError(null);
  };

  const handleAddPackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPkgName.trim()) return;
    const newPkg = {
      id: `pkg-${Date.now()}`,
      name: newPkgName.trim(),
      category: newPkgCategory,
      questionsCount: 44,
      status: 'Active',
    };
    setTestPackages([newPkg, ...testPackages]);
    setNewPkgName('');
    sound.playSuccess();
    setAlertMsg("Yangi test to'plami tizimga qo'shildi!");
    try {
      confetti({ particleCount: 60, spread: 55, origin: { y: 0.6 } });
    } catch {}
    setTimeout(() => setAlertMsg(null), 3000);
  };

  // Merge server + local registered users cleanly (real registered accounts only, zero fake defaults)
  const mergedUsers = (() => {
    const map = new Map<string, any>();
    (telemetry?.recentUsers || []).forEach((u) => {
      if (u?.email) map.set(u.email.toLowerCase(), u);
    });
    localUsers.forEach((u) => {
      const key = u?.email?.toLowerCase();
      if (key && !map.has(key)) {
        map.set(key, {
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role || 'student',
          targetExam: u.targetExam || 'BOTH',
          xp: u.xp || 250,
          joinedAt: u.joinedDate || 'Bugun',
        });
      }
    });
    return Array.from(map.values());
  })();

  const mergedTests = (() => {
    const serverTests = telemetry?.recentTests || [];
    const localFormatted = localTests.map((t: any) => ({
      id: t.id,
      studentName: 'Joriy foydalanuvchi',
      studentEmail: 'local-session',
      title: t.title,
      exam: t.exam || 'SAT',
      scoreDisplay: t.scoreDisplay,
      percentage: t.percentage || 0,
      wrong: typeof t.total === 'number' && typeof t.correct === 'number' ? t.total - t.correct : 0,
      bonus3000: typeof t.total === 'number' && typeof t.correct === 'number' ? (t.total - t.correct) <= 3 : false,
      timestamp: t.timestamp || Date.now(),
    }));
    return [...localFormatted, ...serverTests].slice(0, 40);
  })();

  const totalStudentsCount = Math.max(
    telemetry?.activeStudents ?? 0,
    mergedUsers.filter((u) => u.role !== 'teacher').length
  );
  const totalTeachersCount = Math.max(
    telemetry?.activeTeachers ?? 0,
    mergedUsers.filter((u) => u.role === 'teacher').length
  );
  const totalRegisteredCount = totalStudentsCount + totalTeachersCount;
  const totalTestsDone = (telemetry?.testsCompleted ?? 0) + localTests.length;
  const satTestsDone = (telemetry?.satTestsCompleted ?? 0) + localTests.filter((t) => t.exam === 'SAT').length;
  const ieltsTestsDone = (telemetry?.ieltsTestsCompleted ?? 0) + localTests.filter((t) => t.exam === 'IELTS').length;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl max-h-[90vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-md ${isAuthorized ? 'bg-gradient-to-tr from-emerald-500 to-cyan-600' : 'bg-gradient-to-tr from-rose-500 to-amber-600'}`}>
              {isAuthorized ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>YU Academy Admin Markazi</span>
                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${
                  isAuthorized
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                    : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
                }`}>
                  {isAuthorized ? 'Tasdiqlangan Admin' : 'Kod bilan himoyalangan'}
                </span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAuthorized
                  ? 'Platformadagi barcha o‘quvchilar, ishlangan testlar va jonli analitika nazorati'
                  : 'Oddiy foydalanuvchilar uchun yopiq. Davom etish uchun maxsus Admin kodini kiriting.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAuthorized && (
              <button
                onClick={handleLockAdmin}
                className="px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25 text-xs font-bold hover:bg-rose-500/20 cursor-pointer flex items-center gap-1"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Qulflash</span>
              </button>
            )}
            <button
              onClick={() => { sound.playClick(); onClose(); }}
              className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              title="Yopish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* SECURITY GATE SCREEN (Shown to unauthorized users — ZERO admin data exposed) */}
        {!isAuthorized ? (
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-3xl bg-rose-500/10 border border-rose-500/30 text-rose-500 flex items-center justify-center mb-5 shadow-inner">
              <KeyRound className="w-8 h-8" />
            </div>
            <h4 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-2">
              Admin Ruxsat Kodingizni Kiriting
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
              Sayt statistikasi, ishlangan testlar jurnali va o&apos;quvchilar ro&apos;yxati faqat sayt egasi / administrator kodi orqali ochiladi.
            </p>

            <form onSubmit={handleUnlockSubmit} className="w-full max-w-sm space-y-3">
              <input
                type="password"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="Maxfiy Admin kodini kiriting..."
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-mono text-center tracking-widest focus:outline-none focus:ring-2 focus:ring-cyan-500"
                autoFocus
                required
              />

              {authError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-bold">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={isChecking}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-black text-sm shadow-lg hover:brightness-110 transition-all cursor-pointer disabled:opacity-60"
              >
                {isChecking ? 'Tekshirilmoqda...' : '🔓 Admin Panelni Ochish'}
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Tab Navigation */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 px-6 pt-2.5 bg-white dark:bg-slate-900 gap-4 overflow-x-auto whitespace-nowrap shrink-0">
              <button
                onClick={() => { sound.playClick(); setActiveTab('stats'); }}
                className={`pb-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'stats' ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400' : 'border-transparent text-slate-500'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Jonli Nazorat &amp; Analitika</span>
              </button>
              <button
                onClick={() => { sound.playClick(); setActiveTab('tests'); }}
                className={`pb-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'tests' ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400' : 'border-transparent text-slate-500'
                }`}
              >
                <Database className="w-4 h-4" />
                <span>Ishlangan Testlar ({mergedTests.length})</span>
              </button>
              <button
                onClick={() => { sound.playClick(); setActiveTab('users'); }}
                className={`pb-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'users' ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400' : 'border-transparent text-slate-500'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>O&apos;quvchilar &amp; Ustozlar ({mergedUsers.length})</span>
              </button>
              <button
                onClick={() => { sound.playClick(); setActiveTab('settings'); }}
                className={`pb-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'settings' ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400' : 'border-transparent text-slate-500'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Boshqaruv &amp; Paketlar</span>
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {alertMsg && (
                <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{alertMsg}</span>
                </div>
              )}

              {activeTab === 'stats' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
                    <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/25">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Ro&apos;yxatdan O&apos;tgan (Jami)</span>
                      <span className="text-2xl font-black text-cyan-600 dark:text-cyan-400 font-mono">{totalRegisteredCount.toLocaleString()}</span>
                    </div>
                    <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/25">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">O&apos;quvchilar / Ustozlar</span>
                      <span className="text-xl font-black text-indigo-600 dark:text-indigo-400 font-mono">{totalStudentsCount} / {totalTeachersCount}</span>
                    </div>
                    <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Jami Testlar</span>
                      <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">{totalTestsDone.toLocaleString()}</span>
                    </div>
                    <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/25">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">SAT / IELTS</span>
                      <span className="text-lg font-black text-sky-600 dark:text-sky-400 font-mono">{satTestsDone} / {ieltsTestsDone}</span>
                    </div>
                    <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">≤3 Xato Mukofotlar</span>
                      <span className="text-2xl font-black text-amber-600 dark:text-amber-400 font-mono">{(telemetry?.grandmasterBonuses ?? 0) + localTests.filter((t) => (t.total - t.correct) <= 3).length}</span>
                    </div>
                    <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/25">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Shadowing Mashq</span>
                      <span className="text-2xl font-black text-purple-600 dark:text-purple-400 font-mono">{((telemetry?.shadowingCompleted ?? 0) + localShadowingCount).toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Recent Tests Summary */}
                  <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                        <Activity className="w-4 h-4 text-emerald-500" />
                        <span>So&apos;nggi Topshirilgan Testlar Jurnali</span>
                      </h4>
                      <span className="text-[11px] font-mono text-slate-400">Jonli monitoring</span>
                    </div>
                    <div className="space-y-2">
                      {mergedTests.slice(0, 6).map((t) => (
                        <div key={t.id} className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div>
                            <span className="font-bold text-slate-900 dark:text-white">{t.studentName}</span>
                            <span className="text-slate-400 mx-1.5">•</span>
                            <span className="text-slate-600 dark:text-slate-300">{t.title}</span>
                          </div>
                          <div className="flex items-center gap-2 font-mono">
                            <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-bold">{t.exam}</span>
                            <span className="font-black text-emerald-600 dark:text-emerald-400">{t.scoreDisplay}</span>
                            {t.bonus3000 && (
                              <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300 font-black">+3000 XP</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'tests' && (
                <div className="space-y-4">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">
                    Barcha Ishlangan Testlar Ro&apos;yxati ({mergedTests.length})
                  </h4>
                  <div className="space-y-2">
                    {mergedTests.map((t) => (
                      <div key={t.id} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="font-bold text-slate-900 dark:text-white">{t.title}</div>
                          <div className="text-slate-500 mt-0.5">
                            O&apos;quvchi: <b>{t.studentName}</b> • Xatolar: <b>{t.wrong}</b> • Aniqlik: <b>{t.percentage}%</b>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 font-mono">
                          <span className="px-2.5 py-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold">
                            {t.scoreDisplay}
                          </span>
                          {t.bonus3000 && (
                            <span className="px-2.5 py-1 rounded-xl bg-amber-500 text-slate-950 font-black">🏆 +350 XP</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'users' && (() => {
                const q = searchQuery.trim().toLowerCase();
                const filteredUsers = mergedUsers.filter((u) => {
                  const matchesRole =
                    roleFilter === 'all' ||
                    (roleFilter === 'teacher' ? u.role === 'teacher' : u.role !== 'teacher');
                  if (!matchesRole) return false;
                  if (!q) return true;
                  return (
                    (u.name || '').toLowerCase().includes(q) ||
                    (u.email || '').toLowerCase().includes(q) ||
                    (u.id || '').toLowerCase().includes(q) ||
                    (u.targetExam || '').toLowerCase().includes(q)
                  );
                });

                const refreshFromServer = () => {
                  sound.playClick();
                  const savedCode = typeof window !== 'undefined' ? sessionStorage.getItem(ADMIN_SESSION_KEY) : null;
                  if (savedCode) verifyWithServer(savedCode, true);
                };

                return (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              refreshFromServer();
                            }
                          }}
                          placeholder="Saytdagi foydalanuvchining ismi, emaili yoki ID sini kiriting..."
                          className="w-full pl-10 pr-8 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-bold p-1 cursor-pointer"
                            title="Tozalash"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        {(['all', 'student', 'teacher'] as const).map((rf) => (
                          <button
                            key={rf}
                            type="button"
                            onClick={() => { sound.playClick(); setRoleFilter(rf); }}
                            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                              roleFilter === rf
                                ? 'bg-cyan-500 text-slate-950 border-cyan-500'
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {rf === 'all' ? 'Barchasi' : rf === 'student' ? "O'quvchilar" : 'Ustozlar'}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={refreshFromServer}
                          disabled={isChecking}
                          className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 transition-all cursor-pointer disabled:opacity-50"
                        >
                          {isChecking ? 'Yuklanmoqda...' : 'Qidirish / Yangilash'}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 px-1">
                      <span>
                        Topildi: <b className="text-cyan-600 dark:text-cyan-400">{filteredUsers.length}</b> / {mergedUsers.length} ta ro&apos;yxatdan o&apos;tgan foydalanuvchi
                      </span>
                      {q && <span>Qidiruv: &ldquo;{searchQuery}&rdquo;</span>}
                    </div>

                    {filteredUsers.length === 0 ? (
                      <div className="p-8 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-1.5">
                        <div className="text-2xl">🔎</div>
                        <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200">
                          {q
                            ? `"${searchQuery}" bo'yicha saytda ro'yxatdan o'tgan foydalanuvchi topilmadi.`
                            : "Hozircha ro'yxatdan o'tgan foydalanuvchilar yo'q."}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Foydalanuvchi saytda ro&apos;yxatdan o&apos;tganda uning ismi, emaili va XP natijalari darhol shu ro&apos;yxatda chiqadi.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {filteredUsers.map((u) => (
                          <div
                            key={u.id || u.email}
                            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-600 text-white font-bold text-sm flex items-center justify-center uppercase">
                                {(u.name || u.email || 'U').charAt(0)}
                              </div>
                              <div>
                                <span className="text-xs font-bold text-slate-900 dark:text-white block">{u.name}</span>
                                <span className="text-[11px] text-slate-500 font-mono">
                                  {u.email} • {u.joinedAt} {u.targetExam ? `• ${u.targetExam}` : ''}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 text-xs font-semibold">
                              <span className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                                {u.role === 'teacher' ? '👨‍🏫 Ustoz' : "🎓 O'quvchi"}
                              </span>
                              <span className="text-cyan-600 dark:text-cyan-400 font-mono font-bold">
                                {(u.xp || 0).toLocaleString()} XP
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {activeTab === 'settings' && (
                <div className="space-y-5">
                  <form onSubmit={handleAddPackage} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                      Yangi Extreme Test Paketini Qo&apos;shish:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                      <input
                        type="text"
                        value={newPkgName}
                        onChange={(e) => setNewPkgName(e.target.value)}
                        placeholder="Test paketi nomi..."
                        className="sm:col-span-2 px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                        required
                      />
                      <select
                        value={newPkgCategory}
                        onChange={(e) => setNewPkgCategory(e.target.value)}
                        className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                      >
                        <option value="SAT Math Extreme">SAT Math Extreme</option>
                        <option value="SAT RW Hard">SAT RW Hard</option>
                        <option value="IELTS Reading">IELTS Reading Band 9</option>
                        <option value="IELTS Listening">IELTS Listening Band 9</option>
                        <option value="IELTS Writing">IELTS Writing Band 9</option>
                      </select>
                      <button type="submit" className="py-2 px-4 rounded-xl text-xs font-bold bg-cyan-500 text-slate-950 cursor-pointer flex items-center justify-center gap-1">
                        <Plus className="w-4 h-4" />
                        <span>Qo&apos;shish</span>
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2">
                    {testPackages.map((pkg) => (
                      <div key={pkg.id} className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white">{pkg.name}</span>
                          <span className="text-slate-400 ml-2">({pkg.category})</span>
                        </div>
                        <button
                          onClick={() => setTestPackages(testPackages.filter((p) => p.id !== pkg.id))}
                          className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-3 bg-slate-100 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between">
              <span className="text-slate-500">🔒 Himoyalangan Admin Sessiyasi • Barcha ma&apos;lumotlar jonli</span>
              <button
                onClick={handleLockAdmin}
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-slate-700 text-white font-bold text-xs cursor-pointer"
              >
                Adminni Qulflash
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
