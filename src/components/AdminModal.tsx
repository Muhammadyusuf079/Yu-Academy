'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Users,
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
  Activity,
  Download,
  Crown,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Ban,
  Megaphone,
  FileJson,
} from 'lucide-react';
import { sound } from '@/lib/sound';
import { applyServerUserOverride } from '@/lib/xp-store';
import confetti from 'canvas-confetti';
import type { PlatformTelemetryState, TelemetryUser } from '@/lib/platform-telemetry';

interface AdminModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminModal({ isOpen, onClose }: AdminModalProps) {
  const [accessCode, setAccessCode] = useState('');
  const adminCode = useRef('');
  const [promoReward, setPromoReward] = useState<'xp' | 'plan'>('xp');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);

  const [telemetry, setTelemetry] = useState<PlatformTelemetryState | null>(null);
  const [accountDirectoryConfigured, setAccountDirectoryConfigured] = useState(false);

  const [activeTab, setActiveTab] = useState<'stats' | 'tests' | 'users' | 'settings'>('stats');
  const [searchQuery, setSearchQuery] = useState('');
  const [activityFilter, setActivityFilter] = useState<'all' | 'recent' | 'inactive' | 'unknown' | 'blocked' | 'legacy'>('all');
  const [userPage, setUserPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'teacher'>('all');
  const [testSearchQuery, setTestSearchQuery] = useState('');
  const [testExamFilter, setTestExamFilter] = useState<'all' | 'SAT' | 'IELTS' | 'CEFR' | 'TOEFL'>('all');

  const [newPkgName, setNewPkgName] = useState('');
  const [newPkgCategory, setNewPkgCategory] = useState('SAT Math Extreme');
  const [newPkgCount, setNewPkgCount] = useState(44);
  const [bannerText, setBannerText] = useState('');
  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<'student' | 'teacher'>('student');
  const [newUserPlan, setNewUserPlan] = useState<'free' | 'plus' | 'pro' | 'premium'>('free');
  const [xpDraftByEmail, setXpDraftByEmail] = useState<Record<string, string>>({});
  const [alertMsg, setAlertMsg] = useState<string | null>(null);
  const [storageMode, setStorageMode] = useState<'kv' | 'disk' | null>(null);

  const callAdminApi = async (
    payload: Record<string, any>,
    options: { silent?: boolean; codeOverride?: string } = {}
  ) => {
    const codeToUse = options.codeOverride ?? adminCode.current;
    if (!codeToUse) return null;

    setIsChecking(true);
    setAuthError(null);
    try {
      const res = await fetch('/api/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, code: codeToUse }),
      });
      const data = await res.json();
      if (!res.ok || !data.authorized) {
        if (res.status === 401 || res.status === 403) {
          setIsAuthorized(false);
          adminCode.current = '';
        }
        if (!options.silent) {
          sound.playError();
          setAuthError(data.error || "Admin kodi noto'g'ri! Kirish rad etildi.");
        }
        return null;
      }
      setIsAuthorized(true);
      setTelemetry(data.stats);
      setAccountDirectoryConfigured(Boolean(data.accountDirectoryConfigured));
      if (data.directoryWarning) setAuthError(data.directoryWarning);
      if (data.storageMode === 'kv' || data.storageMode === 'disk') {
        setStorageMode(data.storageMode);
      }
      setBannerText(data.stats?.platformBanner || '');
      adminCode.current = codeToUse;
      setAccessCode('');

      // Push Admin edits instantaneously to active client session if this user is logged in here
      if (payload.action === 'update_user' && payload.email && Array.isArray(data.stats?.recentUsers)) {
        const edited = data.stats.recentUsers.find(
          (u: TelemetryUser) => u.email.toLowerCase() === String(payload.email).toLowerCase()
        );
        if (edited) {
          setXpDraftByEmail((prev) => {
            const next = { ...prev };
            delete next[edited.email];
            return next;
          });
          applyServerUserOverride({
            email: edited.email,
            xp: edited.xp,
            plan: edited.plan,
            role: edited.role,
            isBlocked: edited.isBlocked,
            adminOverrideVersion: edited.adminOverrideVersion,
            forceApply: true,
          });
        }
      }

      if (data.actionMessage) {
        setAlertMsg(data.actionMessage);
        setTimeout(() => setAlertMsg(null), 3500);
      }
      if (!options.silent && !payload.action) sound.playSuccess();
      return data;
    } catch {
      if (!options.silent) {
        sound.playError();
        setAuthError("Server bilan bog'lanishda xatolik yuz berdi.");
      }
      return null;
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    setActivityFilter('all');
    setRoleFilter('all');
    setSearchQuery('');
    setUserPage(1);
    sessionStorage.removeItem('yu_admin_session_code');
    const savedCode = adminCode.current;
    if (savedCode) {
      callAdminApi({ action: 'verify' }, { silent: true, codeOverride: savedCode });
    } else {
      setIsAuthorized(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    callAdminApi({ action: 'verify' }, { silent: false, codeOverride: accessCode });
  };

  const handleLockAdmin = () => {
    sound.playClick();
    adminCode.current = '';
    setIsAuthorized(false);
    setTelemetry(null);
    setAccessCode('');
    setAuthError(null);
  };

  const handleAddPackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPkgName.trim()) return;
    sound.playSuccess();
    await callAdminApi({
      action: 'add_package',
      name: newPkgName.trim(),
      category: newPkgCategory,
      questionsCount: newPkgCount,
    });
    setNewPkgName('');
    try {
      confetti({ particleCount: 55, spread: 50, origin: { y: 0.6 } });
    } catch {}
  };

  const mergedUsers = telemetry?.recentUsers || [];

  const mergedTests = telemetry?.recentTests || [];
  const totalTestsDone = telemetry?.testsCompleted ?? 0;
  const satTestsDone = telemetry?.satTestsCompleted ?? 0;
  const ieltsTestsDone = telemetry?.ieltsTestsCompleted ?? 0;
  const totalRegisteredCount = mergedUsers.length;
  const totalStudentsCount = mergedUsers.filter((user) => user.role === 'student').length;
  const totalTeachersCount = mergedUsers.filter((user) => user.role === 'teacher').length;
  const customPackages = telemetry?.customPackages || [];
  const auditLogs = telemetry?.adminAuditLog || [];

  const planBreakdown = {
    free: mergedUsers.filter((u) => !u.plan || u.plan === 'free').length,
    plus: mergedUsers.filter((u) => u.plan === 'plus').length,
    pro: mergedUsers.filter((u) => u.plan === 'pro').length,
    premium: mergedUsers.filter((u) => u.plan === 'premium').length,
  };

  const handleExportUsersCsv = () => {
    sound.playClick();
    const header = ['ID', 'Ism', 'Email', 'Rol', 'Tarif', 'Imtihon', 'XP', 'Sana'].join(',');
    const rows = mergedUsers.map((u) =>
      [
        `"${u.id || ''}"`,
        `"${(u.name || '').replace(/"/g, '""')}"`,
        `"${u.email || ''}"`,
        u.role || 'student',
        u.plan || 'free',
        u.targetExam || 'BOTH',
        u.xp || 0,
        `"${u.joinedAt || ''}"`,
      ].join(',')
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yu-academy-users-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExportJsonBackup = () => {
    sound.playClick();
    const json = JSON.stringify({ users: mergedUsers, tests: mergedTests, telemetry }, null, 2);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yu-academy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleManualAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;
    sound.playSuccess();
    await callAdminApi({
      action: 'add_user',
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      role: newUserRole,
      plan: newUserPlan,
    });
    setNewUserName('');
    setNewUserEmail('');
    setShowAddUserForm(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-2.5 sm:p-5 bg-slate-950/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-6xl max-h-[92vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Executive Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-md ${
                isAuthorized
                  ? 'bg-gradient-to-tr from-emerald-500 to-cyan-600'
                  : 'bg-gradient-to-tr from-rose-500 to-amber-600'
              }`}
            >
              {isAuthorized ? <Unlock className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                <span>YU Academy boshqaruvi</span>
                <span
                  className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${
                    isAuthorized
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
                  }`}
                >
                  {isAuthorized ? 'Tasdiqlangan Admin' : 'Himoyalangan'}
                </span>
                {isAuthorized && storageMode && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      storageMode === 'kv'
                        ? 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/30'
                        : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30'
                    }`}
                    title={
                      storageMode === 'kv'
                        ? 'Global Redis KV ulangan — barcha qurilmalarda doimiy sinxronizatsiya faol'
                        : 'Global Redis KV ulanmagan (Vercel Storage da Upstash Redis/KV ulanganda barcha hududlar va deploylar orasida doimiy saqlanadi)'
                    }
                  >
                    {storageMode === 'kv' ? '☁️ Global KV Faol' : '💾 Lokal/Instance Xotira'}
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isAuthorized
                  ? 'Haqiqiy ro‘yxatdan o‘tgan foydalanuvchilar, tariflar, test paketlari va audit nazorati'
                  : 'Faqat sayt administratori kodi bilan kirish mumkin'}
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
                <span className="hidden sm:inline">Qulflash</span>
              </button>
            )}
            <button
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
              title="Yopish"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* SECURITY GATE SCREEN */}
        {!isAuthorized ? (
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-3xl bg-rose-500/10 border border-rose-500/30 text-rose-500 flex items-center justify-center mb-5 shadow-inner">
              <KeyRound className="w-8 h-8" />
            </div>
            <h4 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-2">
              Admin parolini kiriting
            </h4>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
              Ro&apos;yxatdan o&apos;tgan foydalanuvchilar, tarif boshqaruvi va sayt analitikasi oddiy foydalanuvchilar uchun yopiq.
            </p>

            <form onSubmit={handleUnlockSubmit} autoComplete="off" className="w-full max-w-sm space-y-3">
              <input
                type="text"
                name="admin-access-code"
                autoComplete="off"
                spellCheck={false}
                aria-label="Admin paroli"
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="Maxfiy Admin kodini kiriting..."
                style={{ WebkitTextSecurity: 'disc' }}
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white text-sm font-mono text-center tracking-widest focus:outline-none focus:ring-2 focus:ring-cyan-500"
                autoFocus
                required
              />

              {authError && (
                <div role="alert" className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-bold">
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
            {/* Navigation Tabs */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 px-6 pt-2.5 bg-white dark:bg-slate-900 gap-5 overflow-x-auto whitespace-nowrap shrink-0">
              <button
                onClick={() => { sound.playClick(); setActiveTab('stats'); }}
                className={`pb-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'stats' ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400' : 'border-transparent text-slate-500'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Analitika &amp; Audit</span>
              </button>
              <button
                onClick={() => { sound.playClick(); setActiveTab('users'); }}
                className={`pb-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'users' ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400' : 'border-transparent text-slate-500'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Foydalanuvchilar ({totalRegisteredCount})</span>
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
                onClick={() => { sound.playClick(); setActiveTab('settings'); }}
                className={`pb-3 text-xs sm:text-sm font-bold border-b-2 flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'settings' ? 'border-cyan-500 text-cyan-600 dark:text-cyan-400' : 'border-transparent text-slate-500'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Paketlar &amp; Sozlamalar ({customPackages.length})</span>
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
              {authError && <p role="alert" className="rounded-lg border border-rose-300 p-3 text-sm text-rose-700 dark:text-rose-300">{authError}</p>}
              {alertMsg && (
                <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{alertMsg}</span>
                </div>
              )}

              {/* TAB 1: ANALYTICS & AUDIT */}
              {activeTab === 'stats' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
                    <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/25">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Jami Ro&apos;yxatdan O&apos;tgan</span>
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
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">≤3 Xato Mukofot</span>
                      <span className="text-2xl font-black text-amber-600 dark:text-amber-400 font-mono">
                        {telemetry?.grandmasterBonuses ?? 0}
                      </span>
                    </div>
                    <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/25">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">Shadowing Mashq</span>
                      <span className="text-2xl font-black text-purple-600 dark:text-purple-400 font-mono">
                        {(telemetry?.shadowingCompleted ?? 0).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {/* Plan Breakdown & Exam Share */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-2">
                        <Crown className="w-4 h-4 text-amber-500" />
                        <span>Tariflar Bo&apos;yicha Taqsimot</span>
                      </h4>
                      <div className="grid grid-cols-4 gap-2 text-center text-xs">
                        {[
                          { label: 'Free', count: planBreakdown.free, cls: 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200' },
                          { label: 'Plus', count: planBreakdown.plus, cls: 'bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-500/30' },
                          { label: 'Pro', count: planBreakdown.pro, cls: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30' },
                          { label: 'VIP', count: planBreakdown.premium, cls: 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30' },
                        ].map((p) => (
                          <div key={p.label} className={`p-3 rounded-xl font-bold ${p.cls}`}>
                            <div className="text-lg font-black font-mono">{p.count}</div>
                            <div className="text-[10px] uppercase">{p.label}</div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3">
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-500" />
                        <span>Admin Audit Jurnali</span>
                      </h4>
                      {auditLogs.length === 0 ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400">Hozircha o&apos;zgartirishlar qayd etilmagan.</p>
                      ) : (
                        <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1 text-[11px]">
                          {auditLogs.slice(0, 8).map((log) => (
                            <div key={log.id} className="flex items-center justify-between gap-2 py-1 border-b border-slate-200/70 dark:border-slate-700/50">
                              <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">{log.action}</span>
                              <span className="truncate text-slate-600 dark:text-slate-300 flex-1">{log.detail}</span>
                              <span className="text-slate-400 font-mono shrink-0">{log.timestamp.slice(11, 19)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Recent Tests Summary */}
                  <div className="p-5 rounded-3xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
                        <Activity className="w-4 h-4 text-emerald-500" />
                        <span>So&apos;nggi Topshirilgan Testlar</span>
                      </h4>
                      <span className="text-[11px] font-mono text-slate-400">Real vaqt</span>
                    </div>
                    {mergedTests.length === 0 ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400">Hozircha topshirilgan testlar yo&apos;q.</p>
                    ) : (
                      <div className="space-y-2">
                        {mergedTests.slice(0, 6).map((t) => (
                          <div
                            key={t.id}
                            className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <span className="font-bold text-slate-900 dark:text-white">{t.studentName}</span>
                              <span className="text-slate-400 mx-1.5">•</span>
                              <span className="text-slate-600 dark:text-slate-300">{t.title}</span>
                            </div>
                            <div className="flex items-center gap-2 font-mono">
                              <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 font-bold">
                                {t.exam}
                              </span>
                              <span className="font-black text-emerald-600 dark:text-emerald-400">{t.scoreDisplay}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: USERS DIRECTORY + FULL ADMIN CONTROLS */}
              {activeTab === 'users' && (() => {
                const q = searchQuery.trim().toLowerCase();
                const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;
                const lastSeenAt = (user: TelemetryUser) => Date.parse(user.lastSeen || '');
                const recentlySeenCount = mergedUsers.filter((user) => lastSeenAt(user) >= cutoff).length;
                const filteredUsers = mergedUsers.filter((u) => {
                  const lastSeen = lastSeenAt(u);
                  if (activityFilter === 'recent' && !(lastSeen >= cutoff)) return false;
                  if (activityFilter === 'inactive' && !(lastSeen < cutoff)) return false;
                  if (activityFilter === 'unknown' && Number.isFinite(lastSeen)) return false;
                  if (activityFilter === 'blocked' && !u.isBlocked) return false;
                  if (activityFilter === 'legacy' && u.accountId) return false;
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
                }).sort((left, right) =>
                  (lastSeenAt(right) || 0) - (lastSeenAt(left) || 0) || left.email.localeCompare(right.email)
                );
                const pageCount = Math.max(1, Math.ceil(filteredUsers.length / 25));
                const visiblePage = Math.min(userPage, pageCount);

                const refreshUsers = () => {
                  sound.playClick();
                  callAdminApi({ action: 'verify' });
                };

                return (
                  <div className="space-y-4">
                    <div className="flex flex-col lg:flex-row gap-2">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => { setSearchQuery(e.target.value); setUserPage(1); }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              refreshUsers();
                            }
                          }}
                          placeholder="Saytdagi foydalanuvchining ismi, emaili yoki ID sini kiriting..."
                          className="w-full pl-10 pr-8 py-2.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => { setSearchQuery(''); setUserPage(1); }}
                            className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-bold p-1 cursor-pointer"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(['all', 'student', 'teacher'] as const).map((rf) => (
                          <button
                            key={rf}
                            type="button"
                            onClick={() => { sound.playClick(); setRoleFilter(rf); setUserPage(1); }}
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
                          onClick={refreshUsers}
                          disabled={isChecking}
                          className="px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 cursor-pointer disabled:opacity-50"
                        >
                          {isChecking ? 'Yuklanmoqda...' : 'Qidirish / Yangilash'}
                        </button>
                        <button
                          type="button"
                          onClick={handleExportUsersCsv}
                          className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 cursor-pointer inline-flex items-center gap-1"
                          title="Ro'yxatni CSV fayl qilib yuklab olish"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>CSV</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleExportJsonBackup}
                          className="px-3 py-2 rounded-xl text-xs font-bold bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/25 cursor-pointer inline-flex items-center gap-1"
                          title="To'liq JSON zaxira nusxa"
                        >
                          <FileJson className="w-3.5 h-3.5" />
                          <span>JSON</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => { sound.playClick(); setShowAddUserForm((v) => !v); }}
                          className="px-3 py-2 rounded-xl text-xs font-bold bg-cyan-500 text-slate-950 hover:brightness-110 cursor-pointer inline-flex items-center gap-1"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>+ Qo&apos;shish</span>
                        </button>
                      </div>
                    </div>

                    {showAddUserForm && (
                      <form
                        onSubmit={handleManualAddUser}
                        className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 grid grid-cols-1 sm:grid-cols-5 gap-2"
                      >
                        <input
                          type="text"
                          value={newUserName}
                          onChange={(e) => setNewUserName(e.target.value)}
                          placeholder="Foydalanuvchi ismi..."
                          className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                          required
                        />
                        <input
                          type="email"
                          value={newUserEmail}
                          onChange={(e) => setNewUserEmail(e.target.value)}
                          placeholder="Email manzili..."
                          className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                          required
                        />
                        <select
                          value={newUserRole}
                          onChange={(e) => setNewUserRole(e.target.value as 'student' | 'teacher')}
                          className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                        >
                          <option value="student">O&apos;quvchi</option>
                          <option value="teacher">Ustoz</option>
                        </select>
                        <select
                          value={newUserPlan}
                          onChange={(e) => setNewUserPlan(e.target.value as any)}
                          className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                        >
                          <option value="free">Free</option>
                          <option value="plus">Plus</option>
                          <option value="pro">Pro</option>
                          <option value="premium">Premium VIP</option>
                        </select>
                        <button
                          type="submit"
                          className="py-2 px-3 rounded-xl text-xs font-black bg-cyan-500 text-slate-950 hover:brightness-110 cursor-pointer"
                        >
                          Saqlash ✓
                        </button>
                      </form>
                    )}

                    {!accountDirectoryConfigured && (
                      <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                        Email orqali akkaunt ochish xizmati ulanmagan. Hozir faqat serverda saqlangan profillar ko‘rinadi.
                      </p>
                    )}
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      Jami {mergedUsers.length} ta profil. So‘nggi 30 kunda {recentlySeenCount} tasi kirgan.
                    </p>
                    <label className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      Akkaunt holati
                      <select value={activityFilter} onChange={(event) => {
                        setActivityFilter(event.target.value as typeof activityFilter);
                        setUserPage(1);
                      }} className="rounded-lg border border-slate-300 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
                        <option value="all">Barcha akkauntlar</option>
                        <option value="recent">So‘nggi 30 kunda kirgan</option>
                        <option value="inactive">30 kundan beri kirmagan</option>
                        <option value="unknown">Faollik sanasi noma’lum</option>
                        <option value="blocked">Bloklangan</option>
                        <option value="legacy">Eski yoki tasdiqlanmagan profil</option>
                      </select>
                    </label>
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
                            ? `"${searchQuery}" bo'yicha ro'yxatdan o'tgan foydalanuvchi topilmadi.`
                            : "Hozircha ro'yxatdan o'tgan foydalanuvchilar yo'q."}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {filteredUsers.slice((visiblePage - 1) * 25, visiblePage * 25).map((u) => (
                          <div
                            key={u.id || u.email}
                            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 text-white font-black text-sm flex items-center justify-center uppercase shrink-0">
                                {(u.name || u.email || 'U').charAt(0)}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">{u.name}</span>
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 font-mono font-bold">
                                    {(u.xp || 0).toLocaleString()} XP
                                  </span>
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-black uppercase">
                                    {(u.plan || 'free').toUpperCase()}
                                  </span>
                                  {u.accountId && <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">Tasdiqlangan</span>}
                                  {u.isBlocked && (
                                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300 font-bold">
                                      Blokda
                                    </span>
                                  )}
                                </div>
                                <span className="text-[11px] text-slate-500 font-mono block truncate">
                                  {u.email} • {u.joinedAt} {u.targetExam ? `• ${u.targetExam}` : ''}
                                  {Number.isFinite(lastSeenAt(u)) ? ` • Oxirgi: ${new Date(lastSeenAt(u)).toISOString().slice(0, 10)}` : ' • Oxirgi kirish sanasi noma’lum'}
                                </span>
                                <div className="flex flex-wrap items-center gap-1.5 mt-1.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                                  <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                                    🔥 {u.streak ?? 0} kun
                                  </span>
                                  <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                                    📝 {u.testsUsedCount ?? 0} test
                                  </span>
                                  <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                                    🎙️ {u.shadowingUsedCount ?? 0} shad
                                  </span>
                                  <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                                    🤖 {u.aiSpeakingUsed ?? 0} AI
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Executive Admin Controls per user */}
                            <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                              <select
                                value={u.plan || 'free'}
                                onChange={(e) => {
                                  sound.playClick();
                                  callAdminApi({ action: 'update_user', email: u.email, plan: e.target.value });
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold cursor-pointer"
                                title="Tarifni o'zgartirish"
                              >
                                <option value="free">Free</option>
                                <option value="plus">Plus</option>
                                <option value="pro">Pro</option>
                                <option value="premium">Premium VIP</option>
                              </select>

                              <div className="inline-flex items-center rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-hidden">
                                <input
                                  type="number"
                                  min={0}
                                  value={xpDraftByEmail[u.email] ?? String(u.xp ?? 0)}
                                  onChange={(e) =>
                                    setXpDraftByEmail((prev) => ({ ...prev, [u.email]: e.target.value }))
                                  }
                                  className="w-20 px-2 py-1.5 text-xs font-mono bg-transparent text-slate-900 dark:text-white focus:outline-none"
                                  title="Yangi XP miqdori"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextVal = Number(xpDraftByEmail[u.email] ?? u.xp ?? 0);
                                    if (!isNaN(nextVal)) {
                                      sound.playSuccess();
                                      callAdminApi({ action: 'update_user', email: u.email, setXp: nextVal });
                                    }
                                  }}
                                  className="px-2 py-1.5 bg-cyan-500 text-slate-950 font-black text-[11px] hover:brightness-110 cursor-pointer"
                                  title="Belgilangan XP ni saqlash"
                                >
                                  XP ✓
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => {
                                  sound.playClick();
                                  callAdminApi({
                                    action: 'update_user',
                                    email: u.email,
                                    role: u.role === 'teacher' ? 'student' : 'teacher',
                                  });
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-cyan-500 cursor-pointer"
                                title="Rolni almashtirish"
                              >
                                {u.role === 'teacher' ? '👨‍🏫 Ustoz' : "🎓 O'quvchi"}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  sound.playSuccess();
                                  callAdminApi({ action: 'update_user', email: u.email, bonusXp: 500 });
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/25 cursor-pointer inline-flex items-center gap-1"
                                title="+500 XP berish"
                              >
                                <Sparkles className="w-3 h-3" />
                                <span>+500 XP</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  sound.playClick();
                                  callAdminApi({ action: 'update_user', email: u.email, isBlocked: !u.isBlocked });
                                }}
                                className={`px-2 py-1.5 rounded-lg border cursor-pointer inline-flex items-center gap-1 ${
                                  u.isBlocked
                                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/35'
                                    : 'bg-white dark:bg-slate-900 text-slate-500 border-slate-200 dark:border-slate-700 hover:border-rose-400'
                                }`}
                                title={u.isBlocked ? "Blokdan chiqarish" : "Vaqtincha bloklash"}
                              >
                                <Ban className="w-3 h-3" />
                                <span>{u.isBlocked ? 'Blokda' : 'Faol'}</span>
                              </button>

                              {!u.accountId && (<button
                                type="button"
                                onClick={() => {
                                  sound.playClick();
                                  callAdminApi({ action: 'delete_user', email: u.email });
                                }}
                                className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/30 cursor-pointer"
                                title="Foydalanuvchini o'chirish"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>)}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {pageCount > 1 && (
                      <nav aria-label="Foydalanuvchilar sahifalari" className="flex items-center justify-between gap-2 text-xs">
                        <button type="button" disabled={visiblePage === 1} onClick={() => setUserPage(visiblePage - 1)} className="p-2 disabled:opacity-40">Oldingi</button>
                        <span>{visiblePage} / {pageCount}</span>
                        <button type="button" disabled={visiblePage === pageCount} onClick={() => setUserPage(visiblePage + 1)} className="p-2 disabled:opacity-40">Keyingi</button>
                      </nav>
                    )}
                  </div>
                );
              })()}

              {/* TAB 3: COMPLETED TESTS WITH SEARCH & EXAM FILTER */}
              {activeTab === 'tests' && (() => {
                const tq = testSearchQuery.trim().toLowerCase();
                const filteredTests = mergedTests.filter((t) => {
                  if (testExamFilter !== 'all' && t.exam !== testExamFilter) return false;
                  if (!tq) return true;
                  return (
                    (t.title || '').toLowerCase().includes(tq) ||
                    (t.studentName || '').toLowerCase().includes(tq)
                  );
                });

                return (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={testSearchQuery}
                          onChange={(e) => setTestSearchQuery(e.target.value)}
                          placeholder="Test nomi yoki o'quvchi bo'yicha qidirish..."
                          className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="flex gap-1.5">
                        {(['all', 'SAT', 'IELTS', 'CEFR', 'TOEFL'] as const).map((ex) => (
                          <button
                            key={ex}
                            type="button"
                            onClick={() => { sound.playClick(); setTestExamFilter(ex); }}
                            className={`px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                              testExamFilter === ex
                                ? 'bg-cyan-500 text-slate-950 border-cyan-500'
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {ex === 'all' ? 'Barchasi' : ex}
                          </button>
                        ))}
                      </div>
                    </div>

                    {filteredTests.length === 0 ? (
                      <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-center text-xs text-slate-500">
                        Mos natija topilmadi.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {filteredTests.map((t) => (
                          <div
                            key={t.id}
                            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs"
                          >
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
                    )}
                  </div>
                );
              })()}

              {/* TAB 4: PERSISTENT PACKAGE MANAGER, ANNOUNCEMENTS & SETTINGS */}
              {activeTab === 'settings' && (
                <div className="space-y-5">
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2.5">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                      <Megaphone className="w-4 h-4 text-amber-500" />
                      <span>Platforma E&apos;loni (Serverga Saqlanadi):</span>
                    </span>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={bannerText}
                        onChange={(e) => setBannerText(e.target.value)}
                        placeholder="Masalan: Digital SAT 2026 yangi Mocklar qo'shildi..."
                        className="flex-1 px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                      />
                      <button
                        type="button"
                        onClick={() => { sound.playClick(); callAdminApi({ action: 'set_banner', banner: bannerText }); }}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-slate-950 hover:brightness-110 cursor-pointer"
                      >
                        Saqlash
                      </button>
                    </div>
                  </div>

                  <section className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
                    <h3 className="text-sm font-bold">Promo-kodlar</h3>
                    <form className="flex flex-wrap gap-2 text-xs" onSubmit={async (event) => {
                      event.preventDefault();
                      const form = event.currentTarget;
                      const data = new FormData(form);
                      const result = await callAdminApi({
                        action: 'create_promo',
                        promoCode: data.get('code'),
                        rewardType: promoReward,
                        bonusXp: Number(data.get('xp')),
                        plan: data.get('plan'),
                        maxUses: Number(data.get('limit')),
                      });
                      if (result?.actionMessage?.startsWith('Promo-kod yaratildi')) form.reset();
                    }}>
                      <label className="grid gap-1">Kod
                        <input className="px-2 py-2 rounded-lg border bg-white dark:bg-slate-900 dark:border-slate-700" name="code" pattern="[A-Za-z0-9_\-]{3,64}" maxLength={64} required />
                      </label>
                      <label className="grid gap-1">Mukofot
                        <select className="px-2 py-2 rounded-lg border bg-white dark:bg-slate-900 dark:border-slate-700" value={promoReward} onChange={(event) => setPromoReward(event.target.value === 'plan' ? 'plan' : 'xp')}>
                          <option value="xp">XP</option><option value="plan">Tarif</option>
                        </select>
                      </label>
                      {promoReward === 'xp' ? (
                        <label className="grid gap-1">XP miqdori
                          <input className="w-24 px-2 py-2 rounded-lg border bg-white dark:bg-slate-900 dark:border-slate-700" name="xp" type="number" min={100} max={100000} defaultValue={500} required />
                        </label>
                      ) : (
                        <label className="grid gap-1">Tarif
                          <select className="px-2 py-2 rounded-lg border bg-white dark:bg-slate-900 dark:border-slate-700" name="plan">
                            <option value="plus">Plus</option><option value="pro">Pro</option><option value="premium">Premium</option>
                          </select>
                        </label>
                      )}
                      <label className="grid gap-1">Necha marta
                        <input className="w-24 px-2 py-2 rounded-lg border bg-white dark:bg-slate-900 dark:border-slate-700" type="number" name="limit" min={1} max={10000} defaultValue={50} required />
                      </label>
                      <button type="submit" disabled={isChecking} className="self-end rounded-lg bg-cyan-500 px-3 py-2 font-bold text-slate-950 disabled:opacity-50">Yaratish</button>
                    </form>
                    <ul className="divide-y divide-slate-200 dark:divide-slate-700">
                      {telemetry?.promoCodes.map((promo) => (
                        <li key={promo.id} className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span><strong>{promo.code}</strong> · {promo.rewardType === 'xp' ? `+${promo.bonusXp} XP` : promo.plan?.toUpperCase()} · {promo.usedCount}/{promo.maxUses} ishlatilgan</span>
                          <button type="button" disabled={isChecking} onClick={() => callAdminApi({ action: 'toggle_promo', id: promo.id })} className="rounded-lg border px-3 py-1.5 dark:border-slate-600 disabled:opacity-50">
                            {promo.active ? 'To‘xtatish' : 'Yoqish'}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>

                  <form
                    onSubmit={handleAddPackage}
                    className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3"
                  >
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
                      Serverga Saqlanadigan Yangi Test Paketini Qo&apos;shish:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-6 gap-2">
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
                        className="sm:col-span-2 px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700"
                      >
                        <option value="SAT Math Extreme">SAT Math Extreme</option>
                        <option value="SAT RW Hard">SAT RW Hard</option>
                        <option value="IELTS Reading">IELTS Reading Band 9</option>
                        <option value="IELTS Listening">IELTS Listening Band 9</option>
                        <option value="IELTS Writing">IELTS Writing Band 9</option>
                        <option value="CEFR C1–C2">CEFR Multi-Level</option>
                        <option value="TOEFL iBT">TOEFL Academic</option>
                      </select>
                      <input
                        type="number"
                        min={5}
                        max={200}
                        value={newPkgCount}
                        onChange={(e) => setNewPkgCount(Number(e.target.value) || 40)}
                        className="px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-mono"
                        title="Savollar soni"
                      />
                      <button
                        type="submit"
                        className="py-2 px-4 rounded-xl text-xs font-bold bg-cyan-500 text-slate-950 cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Qo&apos;shish</span>
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2">
                    {customPackages.map((pkg) => (
                      <div
                        key={pkg.id}
                        className="p-3.5 rounded-2xl bg-white dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-bold text-slate-900 dark:text-white">{pkg.name}</span>
                          <span className="text-slate-400 ml-2">
                            ({pkg.category} • {pkg.questionsCount} savol)
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              callAdminApi({ action: 'toggle_package', id: pkg.id });
                            }}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                              pkg.status === 'Active'
                                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                : 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                            }`}
                          >
                            {pkg.status === 'Active' ? <PlayCircle className="w-3.5 h-3.5" /> : <PauseCircle className="w-3.5 h-3.5" />}
                            <span>{pkg.status}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              sound.playClick();
                              callAdminApi({ action: 'delete_package', id: pkg.id });
                            }}
                            className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-3 bg-slate-100 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between">
              <span className="text-slate-500">🔒 Himoyalangan Admin Sessiyasi • Barcha o&apos;zgarishlar serverga saqlanadi</span>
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
