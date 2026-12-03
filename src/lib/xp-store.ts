'use client';

import { useState, useEffect, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { sound } from '@/lib/sound';

export type PlanId = 'free' | 'plus' | 'pro' | 'premium';

export interface PlanQuota {
  maxTests: number;
  maxShadowing: number;
  maxWords: number;
  fullAccess: boolean;
}

export const PLAN_QUOTAS: Record<PlanId, PlanQuota> = {
  free: {
    maxTests: 500,
    maxShadowing: 200,
    maxWords: 5000,
    fullAccess: false,
  },
  plus: {
    maxTests: 1500,
    maxShadowing: 400,
    maxWords: 20000,
    fullAccess: false,
  },
  pro: {
    maxTests: 4000,
    maxShadowing: 700,
    maxWords: 40000,
    fullAccess: false,
  },
  premium: {
    maxTests: Infinity,
    maxShadowing: Infinity,
    maxWords: Infinity,
    fullAccess: true,
  },
};

export interface UsageStats {
  usedTestIds: string[];
  usedShadowingIds: number[];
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
const STORAGE_KEY_STREAK = 'yu_user_streak';
const STORAGE_KEY_PLAN = 'yu_active_plan';
const STORAGE_KEY_COMPLETED = 'yu_daily_completed_tasks';
const STORAGE_KEY_QUOTAS = 'yu_usage_quotas_v1';

const DEFAULT_XP = 250;

export function getStoredXP(): number {
  if (typeof window === 'undefined') return DEFAULT_XP;
  try {
    const val = localStorage.getItem(STORAGE_KEY_XP);
    if (val !== null && !isNaN(Number(val))) return Math.max(0, parseInt(val, 10));
  } catch {}
  return DEFAULT_XP;
}

export function getStoredStreak(): number {
  if (typeof window === 'undefined') return 3;
  try {
    const val = localStorage.getItem(STORAGE_KEY_STREAK);
    if (val !== null && !isNaN(Number(val))) return Math.max(1, parseInt(val, 10));
  } catch {}
  return 3;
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
  if (typeof window === 'undefined') return { usedTestIds: [], usedShadowingIds: [] };
  try {
    const raw = localStorage.getItem(STORAGE_KEY_QUOTAS);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        usedTestIds: Array.isArray(parsed.usedTestIds) ? parsed.usedTestIds : [],
        usedShadowingIds: Array.isArray(parsed.usedShadowingIds) ? parsed.usedShadowingIds : [],
      };
    }
  } catch {}
  return { usedTestIds: [], usedShadowingIds: [] };
}

export function useGamification() {
  const [xp, setXp] = useState<number>(DEFAULT_XP);
  const [streak, setStreak] = useState<number>(3);
  const [activePlan, setActivePlan] = useState<PlanId>('free');
  const [completedToday, setCompletedToday] = useState<{ light?: boolean; medium?: boolean; hard?: boolean }>({});
  const [usage, setUsage] = useState<UsageStats>({ usedTestIds: [], usedShadowingIds: [] });
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    setXp(getStoredXP());
    setStreak(getStoredStreak());
    setActivePlan(getStoredPlan());
    setUsage(getStoredUsage());

    try {
      const savedTasks = localStorage.getItem(STORAGE_KEY_COMPLETED);
      if (savedTasks) setCompletedToday(JSON.parse(savedTasks));
    } catch {}

    const handleSync = (e: any) => {
      if (e.detail?.xp !== undefined) setXp(e.detail.xp);
      if (e.detail?.streak !== undefined) setStreak(e.detail.streak);
      if (e.detail?.plan !== undefined) setActivePlan(e.detail.plan);
      if (e.detail?.completed !== undefined) setCompletedToday(e.detail.completed);
      if (e.detail?.usage !== undefined) setUsage(e.detail.usage);
    };

    window.addEventListener('yu_gamification_updated', handleSync);
    return () => window.removeEventListener('yu_gamification_updated', handleSync);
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

  const canTakeTest = useCallback(
    (testId: string): boolean => {
      const plan = getStoredPlan();
      const q = PLAN_QUOTAS[plan];
      if (q.fullAccess || !Number.isFinite(q.maxTests)) return true;
      const currentUsage = getStoredUsage();
      if (currentUsage.usedTestIds.includes(testId)) return true;
      return currentUsage.usedTestIds.length < q.maxTests;
    },
    []
  );

  const recordTestUsage = useCallback(
    (testId: string): boolean => {
      const plan = getStoredPlan();
      const q = PLAN_QUOTAS[plan];
      const currentUsage = getStoredUsage();
      if (currentUsage.usedTestIds.includes(testId)) return true;
      if (!q.fullAccess && Number.isFinite(q.maxTests) && currentUsage.usedTestIds.length >= q.maxTests) {
        return false;
      }
      const nextUsage: UsageStats = {
        ...currentUsage,
        usedTestIds: [...currentUsage.usedTestIds, testId],
      };
      try {
        localStorage.setItem(STORAGE_KEY_QUOTAS, JSON.stringify(nextUsage));
      } catch {}
      setUsage(nextUsage);
      triggerUpdate(getStoredXP(), streak, activePlan, completedToday, nextUsage);
      return true;
    },
    [streak, activePlan, completedToday]
  );

  const canUseShadowing = useCallback(
    (phraseId: number): boolean => {
      const plan = getStoredPlan();
      const q = PLAN_QUOTAS[plan];
      if (q.fullAccess || !Number.isFinite(q.maxShadowing)) return true;
      const currentUsage = getStoredUsage();
      if (currentUsage.usedShadowingIds.includes(phraseId)) return true;
      return currentUsage.usedShadowingIds.length < q.maxShadowing;
    },
    []
  );

  const recordShadowingUsage = useCallback(
    (phraseId: number): boolean => {
      const plan = getStoredPlan();
      const q = PLAN_QUOTAS[plan];
      const currentUsage = getStoredUsage();
      if (currentUsage.usedShadowingIds.includes(phraseId)) return true;
      if (!q.fullAccess && Number.isFinite(q.maxShadowing) && currentUsage.usedShadowingIds.length >= q.maxShadowing) {
        return false;
      }
      const nextUsage: UsageStats = {
        ...currentUsage,
        usedShadowingIds: [...currentUsage.usedShadowingIds, phraseId],
      };
      try {
        localStorage.setItem(STORAGE_KEY_QUOTAS, JSON.stringify(nextUsage));
      } catch {}
      setUsage(nextUsage);
      triggerUpdate(getStoredXP(), streak, activePlan, completedToday, nextUsage);
      return true;
    },
    [streak, activePlan, completedToday]
  );

  return {
    xp,
    streak,
    activePlan,
    quota,
    usedTestIds: usage.usedTestIds,
    usedShadowingIds: usage.usedShadowingIds,
    testsUsedCount: usage.usedTestIds.length,
    shadowingUsedCount: usage.usedShadowingIds.length,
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
  };
}
