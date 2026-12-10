'use client';

import { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { sound } from '@/lib/sound';

export type PlanId = 'free' | 'plus' | 'pro' | 'premium';

export interface PlanQuota {
  maxTests: number;
  maxQuestions: number;
  maxShadowing: number;
  maxWords: number;
  maxDesmosExprs: number;
  maxDesmosPresets: number;
  allowDesmosKSlider: boolean;
  allowDesmosWeb: boolean;
  maxFormulaSections: number;
  maxAiSpeaking: number;
  maxGames: number;
  allowRoyalCert: boolean;
  maxDailyChallenges: number;
  maxGrantUnis: number;
  fullAccess: boolean;
}

export const PLAN_QUOTAS: Record<PlanId, PlanQuota> = {
  free: {
    maxTests: 500,
    maxQuestions: 500,
    maxShadowing: 200,
    maxWords: 5000,
    maxDesmosExprs: 2,
    maxDesmosPresets: 2,
    allowDesmosKSlider: false,
    allowDesmosWeb: false,
    maxFormulaSections: 1,
    maxAiSpeaking: 200,
    maxGames: 4,
    allowRoyalCert: false,
    maxDailyChallenges: 3,
    maxGrantUnis: 3,
    fullAccess: false,
  },
  plus: {
    maxTests: 1500,
    maxQuestions: 1500,
    maxShadowing: 400,
    maxWords: 20000,
    maxDesmosExprs: 4,
    maxDesmosPresets: 4,
    allowDesmosKSlider: true,
    allowDesmosWeb: false,
    maxFormulaSections: 2,
    maxAiSpeaking: 400,
    maxGames: 8,
    allowRoyalCert: false,
    maxDailyChallenges: 10,
    maxGrantUnis: 6,
    fullAccess: false,
  },
  pro: {
    maxTests: 4000,
    maxQuestions: 4000,
    maxShadowing: 700,
    maxWords: 40000,
    maxDesmosExprs: 6,
    maxDesmosPresets: 6,
    allowDesmosKSlider: true,
    allowDesmosWeb: true,
    maxFormulaSections: 4,
    maxAiSpeaking: 700,
    maxGames: 14,
    allowRoyalCert: true,
    maxDailyChallenges: 25,
    maxGrantUnis: 8,
    fullAccess: false,
  },
  premium: {
    maxTests: Infinity,
    maxQuestions: Infinity,
    maxShadowing: Infinity,
    maxWords: Infinity,
    maxDesmosExprs: Infinity,
    maxDesmosPresets: Infinity,
    allowDesmosKSlider: true,
    allowDesmosWeb: true,
    maxFormulaSections: Infinity,
    maxAiSpeaking: Infinity,
    maxGames: Infinity,
    allowRoyalCert: true,
    maxDailyChallenges: Infinity,
    maxGrantUnis: Infinity,
    fullAccess: true,
  },
};

export interface UsageStats {
  usedTestIds: string[];
  usedShadowingIds: number[];
  aiSpeakingUsed: number;
  dailyChallengesUsed: number;
}

export interface GamificationState {
  xp: number;
  streak: number;
  activePlan: PlanId;
  completedToday: {
    light?: boolean;
    medium?: boolean;
    hard?: boolean;
  };
}

const STORAGE_KEY_XP = 'yu_user_xp';
const STORAGE_KEY_STREAK = 'yu_user_streak_v2';
const STORAGE_KEY_STREAK_DATE = 'yu_user_streak_last_date';
const STORAGE_KEY_PLAN = 'yu_active_plan';
const STORAGE_KEY_COMPLETED = 'yu_daily_completed_tasks';
const STORAGE_KEY_QUOTAS = 'yu_usage_quotas_v1';
const STORAGE_KEY_ADMIN_OVERRIDE_MAP = 'yu_admin_override_map_v1';
const STORAGE_KEY_ACCOUNT_CACHE = 'yu_account_state_cache_v1';
const STORAGE_KEY_BLOCKED = 'yu_account_blocked';

const LOCAL_PROGRESS_KEYS = [STORAGE_KEY_STREAK, STORAGE_KEY_STREAK_DATE, STORAGE_KEY_COMPLETED, STORAGE_KEY_QUOTAS];
const GUEST_PROGRESS_KEY = 'yu_guest_progress';

function restoreLocalProgress(progress?: Record<string, string | null>) {
  for (const key of LOCAL_PROGRESS_KEYS) {
    const value = progress?.[key];
    if (typeof value === 'string') localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  }
}

function readLocalProgress() {
  return Object.fromEntries(LOCAL_PROGRESS_KEYS.map((key) => [key, localStorage.getItem(key)]));
}

function getCompletedTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY_COMPLETED) || '{}');
  } catch {
    return {};
  }
}

const DEFAULT_XP = 250;

let syncPushTimer: ReturnType<typeof setTimeout> | null = null;
let lastStatePullTs = 0;

function normalizeEmailKey(email?: string | null): string {
  if (email && email.trim()) return email.trim().toLowerCase();
  if (typeof window === 'undefined') return '';
  try {
    const authRaw = localStorage.getItem('yu_auth_user');
    const authUser = authRaw ? JSON.parse(authRaw) : null;
    return authUser?.email ? String(authUser.email).trim().toLowerCase() : '';
  } catch {
    return '';
  }
}

export function getStoredOverrideVersion(email?: string): number {
  if (typeof window === 'undefined') return 0;
  try {
    const key = normalizeEmailKey(email);
    if (!key) return 0;
    const raw = localStorage.getItem(STORAGE_KEY_ADMIN_OVERRIDE_MAP);
    if (!raw) return 0;
    const map = JSON.parse(raw);
    const val = map?.[key];
    return typeof val === 'number' && val > 0 ? val : 0;
  } catch {
    return 0;
  }
}

function setStoredOverrideVersion(email: string, ver: number): void {
  if (typeof window === 'undefined') return;
  try {
    const key = normalizeEmailKey(email);
    if (!key) return;
    const raw = localStorage.getItem(STORAGE_KEY_ADMIN_OVERRIDE_MAP);
    const map = raw ? JSON.parse(raw) : {};
    map[key] = Math.max(0, ver);
    localStorage.setItem(STORAGE_KEY_ADMIN_OVERRIDE_MAP, JSON.stringify(map));
  } catch {}
}

function saveAccountSnapshot(email?: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    const key = normalizeEmailKey(email);
    if (!key) return;
    const raw = localStorage.getItem(STORAGE_KEY_ACCOUNT_CACHE);
    const cache = raw ? JSON.parse(raw) : {};
    cache[key] = {
      xp: getStoredXP(),
      plan: getStoredPlan(),
      isBlocked: getStoredBlockedState(),
      progress: readLocalProgress(),
    };
    localStorage.setItem(STORAGE_KEY_ACCOUNT_CACHE, JSON.stringify(cache));
  } catch {}
}

export function switchActiveAccountStorage(
  nextEmail: string,
  prevEmail?: string | null,
  fallbackXp = DEFAULT_XP
): void {
  if (typeof window === 'undefined') return;
  try {
    const prevKey = prevEmail ? prevEmail.trim().toLowerCase() : '';
    const nextKey = nextEmail.trim().toLowerCase();

    if (prevKey && prevKey !== nextKey) {
      saveAccountSnapshot(prevKey);
    }

    if (!prevKey || prevKey !== nextKey) {
      const raw = localStorage.getItem(STORAGE_KEY_ACCOUNT_CACHE);
      const cache = raw ? JSON.parse(raw) : {};
      const cached = cache?.[nextKey];
      if (!prevKey) localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(readLocalProgress()));
      restoreLocalProgress(cached?.progress);

      const nextXP =
        typeof cached?.xp === 'number' && !isNaN(cached.xp)
          ? Math.max(0, Math.round(cached.xp))
          : Math.max(0, Math.round(fallbackXp));
      const nextPlan: PlanId =
        cached?.plan && ['free', 'plus', 'pro', 'premium'].includes(cached.plan)
          ? cached.plan
          : 'free';
      const nextBlocked = Boolean(cached?.isBlocked);

      localStorage.setItem(STORAGE_KEY_XP, nextXP.toString());
      localStorage.setItem(STORAGE_KEY_PLAN, nextPlan);
      localStorage.setItem(STORAGE_KEY_BLOCKED, nextBlocked ? '1' : '0');

      window.dispatchEvent(
        new CustomEvent('yu_gamification_updated', {
          detail: {
            xp: nextXP,
            streak: syncAndGetDailyStreak(),
            completed: getCompletedTasks(),
            plan: nextPlan,
            isBlocked: nextBlocked,
            usage: getStoredUsage(),
          },
        })
      );
    }
  } catch {}
}

export function resetActiveAccountToGuest(prevEmail?: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (prevEmail) saveAccountSnapshot(prevEmail);
    restoreLocalProgress(JSON.parse(localStorage.getItem(GUEST_PROGRESS_KEY) || '{}'));
    localStorage.setItem(STORAGE_KEY_XP, DEFAULT_XP.toString());
    localStorage.setItem(STORAGE_KEY_PLAN, 'free');
    localStorage.setItem(STORAGE_KEY_BLOCKED, '0');
    window.dispatchEvent(
      new CustomEvent('yu_gamification_updated', {
        detail: {
          xp: DEFAULT_XP,
          streak: syncAndGetDailyStreak(),
          completed: getCompletedTasks(),
          plan: 'free',
          isBlocked: false,
          usage: getStoredUsage(),
        },
      })
    );
  } catch {}
}

export function getStoredBlockedState(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(STORAGE_KEY_BLOCKED) === '1';
  } catch {
    return false;
  }
}

export function applyServerUserOverride(override: {
  email?: string;
  xp?: number;
  plan?: PlanId;
  role?: 'student' | 'teacher';
  isBlocked?: boolean;
  adminOverrideVersion?: number;
  forceApply?: boolean;
}): void {
  if (typeof window === 'undefined') return;
  try {
    const authRaw = localStorage.getItem('yu_auth_user');
    const authUser = authRaw ? JSON.parse(authRaw) : null;
    const targetEmail = normalizeEmailKey(override.email || authUser?.email);
    if (!targetEmail) return;

    const nextVer =
      typeof override.adminOverrideVersion === 'number' && !isNaN(override.adminOverrideVersion)
        ? override.adminOverrideVersion
        : Date.now();
    const curVer = getStoredOverrideVersion(targetEmail);
    if (!override.forceApply && nextVer < curVer) return;

    const nextXP =
      typeof override.xp === 'number' && !isNaN(override.xp)
        ? Math.max(0, Math.round(override.xp))
        : getStoredXP();
    const nextPlan: PlanId =
      override.plan && ['free', 'plus', 'pro', 'premium'].includes(override.plan)
        ? override.plan
        : getStoredPlan();
    const nextBlocked = Boolean(override.isBlocked);

    // Always persist in per-email cache & override version map
    setStoredOverrideVersion(targetEmail, nextVer);
    try {
      const cacheRaw = localStorage.getItem(STORAGE_KEY_ACCOUNT_CACHE);
      const cache = cacheRaw ? JSON.parse(cacheRaw) : {};
      cache[targetEmail] = { ...cache[targetEmail], xp: nextXP, plan: nextPlan, isBlocked: nextBlocked };
      localStorage.setItem(STORAGE_KEY_ACCOUNT_CACHE, JSON.stringify(cache));

      const regRaw = localStorage.getItem('yu_registered_users');
      if (regRaw) {
        const regList = JSON.parse(regRaw);
        if (Array.isArray(regList)) {
          const rIdx = regList.findIndex((u: any) => u?.email?.toLowerCase() === targetEmail);
          if (rIdx !== -1) {
            regList[rIdx] = {
              ...regList[rIdx],
              xp: nextXP,
              plan: nextPlan,
              role: override.role === 'teacher' || override.role === 'student' ? override.role : regList[rIdx].role,
            };
            localStorage.setItem('yu_registered_users', JSON.stringify(regList));
          }
        }
      }
    } catch {}

    // Only apply to active session storage if override matches the currently signed-in user
    if (!authUser?.email || String(authUser.email).trim().toLowerCase() !== targetEmail) {
      return;
    }

    localStorage.setItem(STORAGE_KEY_XP, nextXP.toString());
    localStorage.setItem(STORAGE_KEY_PLAN, nextPlan);
    localStorage.setItem(STORAGE_KEY_BLOCKED, nextBlocked ? '1' : '0');

    const updatedUser = {
      ...authUser,
      xp: nextXP,
      role: override.role === 'teacher' || override.role === 'student' ? override.role : authUser.role,
    };
    localStorage.setItem('yu_auth_user', JSON.stringify(updatedUser));
    window.dispatchEvent(new CustomEvent('yu_auth_updated', { detail: updatedUser }));

    window.dispatchEvent(
      new CustomEvent('yu_gamification_updated', {
        detail: {
          xp: nextXP,
          streak: getStoredStreak(),
          plan: nextPlan,
          isBlocked: nextBlocked,
          usage: getStoredUsage(),
        },
      })
    );
  } catch {}
}

export function syncCurrentAccountToServer(): void {
  if (typeof window === 'undefined') return;
  if (syncPushTimer) clearTimeout(syncPushTimer);
  syncPushTimer = setTimeout(async () => {
    try {
      const authRaw = localStorage.getItem('yu_auth_user');
      if (!authRaw) return;
      const authUser = JSON.parse(authRaw);
      if (!authUser?.email || authUser.verified !== true) return;

      const u = getStoredUsage();
      const res = await fetch('/api/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sync_user_state',
          id: authUser.id,
          name: authUser.name,
          email: authUser.email,
          role: authUser.role,
          targetExam: authUser.targetExam,
          xp: getStoredXP(),
          streak: getStoredStreak(),
          plan: getStoredPlan(),
          testsUsedCount: u.usedTestIds.length,
          shadowingUsedCount: u.usedShadowingIds.length,
          aiSpeakingUsed: u.aiSpeakingUsed,
          dailyChallengesUsed: u.dailyChallengesUsed,
          clientOverrideVersion: getStoredOverrideVersion(authUser.email),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.serverOverride) {
          applyServerUserOverride({ ...data.serverOverride, email: authUser.email, forceApply: true });
        }
      }
    } catch {}
  }, 350);
}

export async function pullAdminUpdatesForActiveUser(force = false): Promise<void> {
  if (typeof window === 'undefined') return;
  const now = Date.now();
  if (!force && now - lastStatePullTs < 3000) return;
  lastStatePullTs = now;
  try {
    const authRaw = localStorage.getItem('yu_auth_user');
    if (!authRaw) return;
    const authUser = JSON.parse(authRaw);
    if (!authUser?.email || authUser.verified !== true) return;

    const emailKey = String(authUser.email).trim().toLowerCase();
    const res = await fetch('/api/user-state', {
      cache: 'no-store',
    });
    if (!res.ok) return;
    const data = await res.json();
    if (data?.found && data?.user) {
      const serverVer = Number(data.user.adminOverrideVersion) || 0;
      const localVer = getStoredOverrideVersion(emailKey);
      if (serverVer > localVer) {
        applyServerUserOverride({ ...data.user, forceApply: true });
      }
    }
  } catch {}
}

function getTodayLocalDateStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseLocalDateDays(dateStr: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

/**
 * Evaluates and persists the user's daily flame streak:
 * - Same day: preserves current count (deterministic, never random).
 * - Next day (+1 calendar day): increments +1.
 * - Missed 1-2 days: preserves current count until day 3.
 * - Missed 3 or more days (>= 3 days gap): resets all flame streak back to 0.
 * - First visit: initializes cleanly at 0.
 */
export function syncAndGetDailyStreak(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const todayStr = getTodayLocalDateStr();
    const todayDays = parseLocalDateDays(todayStr) ?? Math.floor(Date.now() / 86400000);
    const savedDate = localStorage.getItem(STORAGE_KEY_STREAK_DATE);
    const savedRaw = localStorage.getItem(STORAGE_KEY_STREAK);
    const parsedVal = savedRaw !== null && !isNaN(Number(savedRaw)) ? Math.max(0, parseInt(savedRaw, 10)) : 0;

    if (!savedDate) {
      localStorage.setItem(STORAGE_KEY_STREAK, '0');
      localStorage.setItem(STORAGE_KEY_STREAK_DATE, todayStr);
      return 0;
    }

    const lastDays = parseLocalDateDays(savedDate);
    if (lastDays === null) {
      localStorage.setItem(STORAGE_KEY_STREAK, '0');
      localStorage.setItem(STORAGE_KEY_STREAK_DATE, todayStr);
      return 0;
    }

    const diffDays = todayDays - lastDays;
    let nextStreak = parsedVal;

    if (diffDays <= 0) {
      // Same calendar day (or clock adjusted back)
      nextStreak = parsedVal;
    } else if (diffDays === 1) {
      // Entered consecutively next day -> +1 flame
      nextStreak = parsedVal + 1;
      localStorage.setItem(STORAGE_KEY_STREAK, nextStreak.toString());
      localStorage.setItem(STORAGE_KEY_STREAK_DATE, todayStr);
    } else if (diffDays < 3) {
      // Missed 1-2 days (< 3 days) -> keep count, record today's visit
      nextStreak = parsedVal;
      localStorage.setItem(STORAGE_KEY_STREAK, nextStreak.toString());
      localStorage.setItem(STORAGE_KEY_STREAK_DATE, todayStr);
    } else {
      // Missed 3+ days -> reset flame to 0 and restart from 0
      nextStreak = 0;
      localStorage.setItem(STORAGE_KEY_STREAK, '0');
      localStorage.setItem(STORAGE_KEY_STREAK_DATE, todayStr);
    }

    return nextStreak;
  } catch {
    return 0;
  }
}

export function getStoredXP(): number {
  if (typeof window === 'undefined') return DEFAULT_XP;
  try {
    const val = localStorage.getItem(STORAGE_KEY_XP);
    if (val !== null && !isNaN(Number(val))) return Math.max(0, parseInt(val, 10));
  } catch {}
  return DEFAULT_XP;
}

export function getStoredStreak(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const val = localStorage.getItem(STORAGE_KEY_STREAK);
    if (val !== null && !isNaN(Number(val))) return Math.max(0, parseInt(val, 10));
  } catch {}
  return 0;
}

export function getStoredPlan(): PlanId {
  if (typeof window === 'undefined') return 'free';
  try {
    const val = localStorage.getItem(STORAGE_KEY_PLAN) as any;
    if (['free', 'plus', 'pro', 'premium'].includes(val)) return val;
  } catch {}
  return 'free';
}

export function getStoredUsage(): UsageStats {
  if (typeof window === 'undefined') {
    return {
      usedTestIds: [],
      usedShadowingIds: [],
      aiSpeakingUsed: 0,
      dailyChallengesUsed: 0,
    };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY_QUOTAS);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        usedTestIds: Array.isArray(parsed.usedTestIds) ? parsed.usedTestIds : [],
        usedShadowingIds: Array.isArray(parsed.usedShadowingIds) ? parsed.usedShadowingIds : [],
        aiSpeakingUsed: Number(parsed.aiSpeakingUsed) || 0,
        dailyChallengesUsed: Number(parsed.dailyChallengesUsed) || 0,
      };
    }
  } catch {}
  return {
    usedTestIds: [],
    usedShadowingIds: [],
    aiSpeakingUsed: 0,
    dailyChallengesUsed: 0,
  };
}

/**
 * Equally distributes a numeric plan quota across distinct categories (Tests, Shadowing, Questions, Dictionary)
 * so users always get balanced items from EVERY category without exceeding `maxTotal`.
 */
export function splitByQuotaAcrossCategories<T>(
  items: T[],
  getCategory: (item: T) => string,
  maxTotal: number
): T[] {
  if (!Number.isFinite(maxTotal) || maxTotal >= items.length) return items;
  if (maxTotal <= 0) return [];

  const buckets = new Map<string, T[]>();
  const order: string[] = [];
  for (let i = 0; i < items.length; i++) {
    const key = getCategory(items[i]);
    let arr = buckets.get(key);
    if (!arr) {
      arr = [];
      buckets.set(key, arr);
      order.push(key);
    }
    arr.push(items[i]);
  }

  const numCats = order.length;
  if (numCats === 0) return [];

  const baseCap = Math.floor(maxTotal / numCats);
  const remainder = maxTotal % numCats;
  const taken = new Map<string, number>();
  order.forEach((key, idx) => {
    taken.set(key, baseCap + (idx < remainder ? 1 : 0));
  });

  const usedCount = new Map<string, number>();
  const result: T[] = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const key = getCategory(item);
    const cur = usedCount.get(key) || 0;
    const cap = taken.get(key) || 0;
    if (cur < cap) {
      usedCount.set(key, cur + 1);
      result.push(item);
    }
  }
  return result;
}

export function useGamification() {
  const [xp, setXp] = useState<number>(DEFAULT_XP);
  const [streak, setStreak] = useState<number>(0);
  const [activePlan, setActivePlan] = useState<PlanId>('free');
  const [isBlocked, setIsBlocked] = useState<boolean>(false);
  const [completedToday, setCompletedToday] = useState<{ light?: boolean; medium?: boolean; hard?: boolean }>({});
  const [usage, setUsage] = useState<UsageStats>({
    usedTestIds: [],
    usedShadowingIds: [],
    aiSpeakingUsed: 0,
    dailyChallengesUsed: 0,
  });
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    setXp(getStoredXP());
    setStreak(syncAndGetDailyStreak());
    setActivePlan(getStoredPlan());
    setIsBlocked(getStoredBlockedState());
    setUsage(getStoredUsage());

    try {
      const savedTasks = localStorage.getItem(STORAGE_KEY_COMPLETED);
      if (savedTasks) setCompletedToday(JSON.parse(savedTasks));
    } catch {}

    // Two-way Admin <-> User sync: pull authoritative server state first, then sync
    let cancelled = false;
    pullAdminUpdatesForActiveUser(true).then(() => {
      if (!cancelled) syncCurrentAccountToServer();
    });

    const handleFocusPull = () => {
      if (document.visibilityState === 'visible') {
        pullAdminUpdatesForActiveUser(true);
      }
    };
    const interval = setInterval(() => {
      pullAdminUpdatesForActiveUser();
    }, 8000);

    const handleSync = (e: any) => {
      if (e.detail?.xp !== undefined) setXp(e.detail.xp);
      if (e.detail?.streak !== undefined) setStreak(e.detail.streak);
      if (e.detail?.plan !== undefined) setActivePlan(e.detail.plan);
      if (e.detail?.isBlocked !== undefined) setIsBlocked(e.detail.isBlocked);
      if (e.detail?.completed !== undefined) setCompletedToday(e.detail.completed);
      if (e.detail?.usage !== undefined) setUsage(e.detail.usage);
    };

    window.addEventListener('yu_gamification_updated', handleSync);
    window.addEventListener('focus', handleFocusPull);
    document.addEventListener('visibilitychange', handleFocusPull);
    return () => {
      cancelled = true;
      clearInterval(interval);
      window.removeEventListener('yu_gamification_updated', handleSync);
      window.removeEventListener('focus', handleFocusPull);
      document.removeEventListener('visibilitychange', handleFocusPull);
    };
  }, []);

  const triggerUpdate = (
    newXP: number,
    newStreak: number,
    newPlan: PlanId,
    newCompleted: any,
    newUsage?: UsageStats
  ) => {
    try {
      window.dispatchEvent(
        new CustomEvent('yu_gamification_updated', {
          detail: {
            xp: newXP,
            streak: newStreak,
            plan: newPlan,
            completed: newCompleted,
            usage: newUsage ?? getStoredUsage(),
          },
        })
      );
    } catch {}
  };

  const addXP = useCallback(
    (amount: number, reason?: string) => {
      if (!amount || amount <= 0) return;
      const current = getStoredXP();
      const updated = current + amount;
      try {
        localStorage.setItem(STORAGE_KEY_XP, updated.toString());
      } catch {}
      setXp(updated);
      sound.playCoin();

      const notifMsg = reason ? `+${amount} XP: ${reason}` : `+${amount} XP qo'shildi!`;
      setNotification(notifMsg);
      setTimeout(() => setNotification(null), 3500);

      triggerUpdate(updated, streak, activePlan, completedToday);
      syncCurrentAccountToServer();
    },
    [streak, activePlan, completedToday]
  );

  const claimPlanWithXP = useCallback(
    (planId: 'plus' | 'pro' | 'premium', xpCost: number): boolean => {
      const current = getStoredXP();
      if (current < xpCost) {
        sound.playError();
        return false;
      }
      const updated = current - xpCost;
      try {
        localStorage.setItem(STORAGE_KEY_XP, updated.toString());
        localStorage.setItem(STORAGE_KEY_PLAN, planId);
      } catch {}

      setXp(updated);
      setActivePlan(planId);
      sound.playSuccess();
      try {
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });
      } catch {}

      triggerUpdate(updated, streak, planId, completedToday);
      syncCurrentAccountToServer();
      return true;
    },
    [streak, completedToday]
  );

  const activatePlanDirectly = useCallback(
    (planId: PlanId) => {
      try {
        localStorage.setItem(STORAGE_KEY_PLAN, planId);
      } catch {}
      setActivePlan(planId);
      sound.playSuccess();
      try {
        confetti({ particleCount: 120, spread: 80, origin: { y: 0.5 } });
      } catch {}
      triggerUpdate(getStoredXP(), streak, planId, completedToday);
      syncCurrentAccountToServer();
    },
    [streak, completedToday]
  );

  const completeDailyTask = useCallback(
    (tier: 'light' | 'medium' | 'hard') => {
      if (completedToday[tier]) return;

      const xpMap: Record<string, number> = {
        light: 40,
        medium: 75,
        hard: 110,
      };

      const reward = xpMap[tier] || 40;
      const newCompleted = { ...completedToday, [tier]: true };

      try {
        localStorage.setItem(STORAGE_KEY_COMPLETED, JSON.stringify(newCompleted));
      } catch {}
      setCompletedToday(newCompleted);

      addXP(reward, `${tier === 'light' ? 'Yengil' : tier === 'medium' ? "O'rtacha" : 'Intensiv'} kunlik reja yakunlandi!`);
      try {
        confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
      } catch {}

      triggerUpdate(getStoredXP(), streak, activePlan, newCompleted);
    },
    [completedToday, addXP, streak, activePlan]
  );

  const quota = PLAN_QUOTAS[activePlan] || PLAN_QUOTAS.free;

  const persistUsageUpdate = (nextUsage: UsageStats) => {
    try {
      localStorage.setItem(STORAGE_KEY_QUOTAS, JSON.stringify(nextUsage));
    } catch {}
    setUsage(nextUsage);
    triggerUpdate(getStoredXP(), streak, activePlan, completedToday, nextUsage);
    syncCurrentAccountToServer();
  };

  const canTakeTest = useCallback((testId: string): boolean => {
    const plan = getStoredPlan();
    const q = PLAN_QUOTAS[plan];
    if (q.fullAccess || !Number.isFinite(q.maxTests)) return true;
    const currentUsage = getStoredUsage();
    if (currentUsage.usedTestIds.includes(testId)) return true;
    return currentUsage.usedTestIds.length < q.maxTests;
  }, []);

  const recordTestUsage = useCallback(
    (testId: string): boolean => {
      const plan = getStoredPlan();
      const q = PLAN_QUOTAS[plan];
      const currentUsage = getStoredUsage();
      if (currentUsage.usedTestIds.includes(testId)) return true;
      if (!q.fullAccess && Number.isFinite(q.maxTests) && currentUsage.usedTestIds.length >= q.maxTests) {
        return false;
      }
      persistUsageUpdate({ ...currentUsage, usedTestIds: [...currentUsage.usedTestIds, testId] });
      return true;
    },
    [streak, activePlan, completedToday]
  );

  const canUseShadowing = useCallback((phraseId: number): boolean => {
    const plan = getStoredPlan();
    const q = PLAN_QUOTAS[plan];
    if (q.fullAccess || !Number.isFinite(q.maxShadowing)) return true;
    const currentUsage = getStoredUsage();
    if (currentUsage.usedShadowingIds.includes(phraseId)) return true;
    return currentUsage.usedShadowingIds.length < q.maxShadowing;
  }, []);

  const recordShadowingUsage = useCallback(
    (phraseId: number): boolean => {
      const plan = getStoredPlan();
      const q = PLAN_QUOTAS[plan];
      const currentUsage = getStoredUsage();
      if (currentUsage.usedShadowingIds.includes(phraseId)) return true;
      if (!q.fullAccess && Number.isFinite(q.maxShadowing) && currentUsage.usedShadowingIds.length >= q.maxShadowing) {
        return false;
      }
      persistUsageUpdate({ ...currentUsage, usedShadowingIds: [...currentUsage.usedShadowingIds, phraseId] });
      return true;
    },
    [streak, activePlan, completedToday]
  );

  const incrementCounterQuota = useCallback(
    (field: 'aiSpeakingUsed' | 'dailyChallengesUsed', limitKey: 'maxAiSpeaking' | 'maxDailyChallenges'): boolean => {
      const plan = getStoredPlan();
      const q = PLAN_QUOTAS[plan];
      const currentUsage = getStoredUsage();
      const maxLimit = q[limitKey];
      if (!q.fullAccess && Number.isFinite(maxLimit) && currentUsage[field] >= maxLimit) {
        return false;
      }
      persistUsageUpdate({ ...currentUsage, [field]: currentUsage[field] + 1 });
      return true;
    },
    [streak, activePlan, completedToday]
  );

  const recordAiSpeakingUsage = useCallback(
    () => incrementCounterQuota('aiSpeakingUsed', 'maxAiSpeaking'),
    [incrementCounterQuota]
  );
  const recordDailyChallengeUsage = useCallback(
    () => incrementCounterQuota('dailyChallengesUsed', 'maxDailyChallenges'),
    [incrementCounterQuota]
  );

  return {
    xp,
    streak,
    activePlan,
    isBlocked,
    quota,
    usedTestIds: usage.usedTestIds,
    usedShadowingIds: usage.usedShadowingIds,
    testsUsedCount: usage.usedTestIds.length,
    shadowingUsedCount: usage.usedShadowingIds.length,
    aiSpeakingUsed: usage.aiSpeakingUsed,
    dailyChallengesUsed: usage.dailyChallengesUsed,
    completedToday,
    notification,
    addXP,
    claimPlanWithXP,
    activatePlanDirectly,
    completeDailyTask,
    canTakeTest,
    recordTestUsage,
    canUseShadowing,
    recordShadowingUsage,
    recordAiSpeakingUsage,
    recordDailyChallengeUsage,
  };
}
