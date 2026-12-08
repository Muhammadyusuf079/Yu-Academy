'use client';

import { useState, useEffect, useCallback } from 'react';
import { sound } from '@/lib/sound';
import {
  getStoredXP,
  getStoredStreak,
  getStoredPlan,
  getStoredUsage,
  getStoredOverrideVersion,
  applyServerUserOverride,
  switchActiveAccountStorage,
  resetActiveAccountToGuest,
} from '@/lib/xp-store';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher';
  subject?: string;
  institution?: string;
  targetExam?: 'SAT' | 'IELTS' | 'BOTH';
  targetScore?: string;
  xp: number;
  avatar?: string;
  joinedDate: string;
}

const STORAGE_KEY_AUTH = 'yu_auth_user';

function syncUserToTelemetry(profile: UserProfile) {
  try {
    const plan = getStoredPlan();
    const u = getStoredUsage();
    fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'new_student',
        id: profile.id,
        name: profile.name,
        email: profile.email,
        role: profile.role,
        plan,
        targetExam: profile.targetExam,
        xp: getStoredXP(),
        streak: getStoredStreak(),
        testsUsedCount: u.usedTestIds.length,
        shadowingUsedCount: u.usedShadowingIds.length,
        aiSpeakingUsed: u.aiSpeakingUsed,
        certDownloadsUsed: u.certDownloadsUsed,
        dailyChallengesUsed: u.dailyChallengesUsed,
        clientOverrideVersion: getStoredOverrideVersion(profile.email),
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.serverOverride) {
          applyServerUserOverride({ ...data.serverOverride, email: profile.email, forceApply: true });
        }
      })
      .catch(() => {});
  } catch {}
}

export function getStoredUser(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY_AUTH);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

export function useAuth() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const stored = getStoredUser();
    setUser(stored);
    setIsLoaded(true);
    if (stored?.email) {
      syncUserToTelemetry(stored);
    }

    const handleAuthSync = (e: any) => {
      setUser(e.detail || null);
    };

    window.addEventListener('yu_auth_updated', handleAuthSync);
    return () => window.removeEventListener('yu_auth_updated', handleAuthSync);
  }, []);

  const login = useCallback((profile: UserProfile) => {
    try {
      const prevRaw = localStorage.getItem(STORAGE_KEY_AUTH);
      const prevUser = prevRaw ? JSON.parse(prevRaw) : null;
      switchActiveAccountStorage(profile.email, prevUser?.email || null, profile.xp || 250);

      localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(profile));
      const existingRaw = localStorage.getItem('yu_registered_users');
      const existing: UserProfile[] = existingRaw ? JSON.parse(existingRaw) : [];
      const idx = existing.findIndex((u) => u.email?.toLowerCase() === profile.email?.toLowerCase());
      if (idx === -1) {
        existing.unshift(profile);
      } else {
        existing[idx] = { ...existing[idx], ...profile };
      }
      localStorage.setItem('yu_registered_users', JSON.stringify(existing.slice(0, 200)));
    } catch {}
    syncUserToTelemetry(profile);
    setUser(profile);
    sound.playSuccess();
    try {
      window.dispatchEvent(new CustomEvent('yu_auth_updated', { detail: profile }));
    } catch {}
  }, []);

  const logout = useCallback(() => {
    try {
      const prevRaw = localStorage.getItem(STORAGE_KEY_AUTH);
      const prevUser = prevRaw ? JSON.parse(prevRaw) : null;
      localStorage.removeItem(STORAGE_KEY_AUTH);
      resetActiveAccountToGuest(prevUser?.email || null);
    } catch {}
    setUser(null);
    sound.playClick();
    try {
      window.dispatchEvent(new CustomEvent('yu_auth_updated', { detail: null }));
    } catch {}
  }, []);

  const switchRole = useCallback((role: 'student' | 'teacher') => {
    if (!user) return;
    const updated: UserProfile = { ...user, role };
    login(updated);
  }, [user, login]);

  return {
    user,
    isLoaded,
    isStudent: user?.role === 'student',
    isTeacher: user?.role === 'teacher',
    login,
    logout,
    switchRole,
  };
}
