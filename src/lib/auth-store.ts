'use client';

import { useEffect, useState } from 'react';
import { sound } from '@/lib/sound';
import { applyServerUserOverride, resetActiveAccountToGuest, switchActiveAccountStorage } from '@/lib/xp-store';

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
  verified?: boolean;
}

const STORAGE_KEY_AUTH = 'yu_auth_user';
let verifiedUser: UserProfile | null = null;
let loaded = false;
let signInConfigured = false;
let accountError = '';
let accountRequest: Promise<void> | null = null;

function readProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_AUTH);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getStoredUser(): UserProfile | null {
  if (typeof window === 'undefined') return null;
  const saved = readProfile();
  if (verifiedUser) return saved?.id === verifiedUser.id ? { ...verifiedUser, role: saved.role } : verifiedUser;
  return (saved?.id?.startsWith('yu-demo-') ? saved : null);
}

function notifyAuth() {
  window.dispatchEvent(new CustomEvent('yu_auth_updated', { detail: getStoredUser() }));
}

function setProfile(profile: UserProfile) {
  const previous = readProfile();
  switchActiveAccountStorage(profile.email, previous?.email, profile.xp);
  localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(profile));
}

function clearProfile() {
  const previous = readProfile();
  localStorage.removeItem(STORAGE_KEY_AUTH);
  if (previous) resetActiveAccountToGuest(previous.email);
}

function loadAccount() {
  if (accountRequest) return accountRequest;
  accountRequest = (async () => {
    try {
      const res = await fetch('/api/account', { method: 'POST', cache: 'no-store' });
      if (!res.ok) {
        accountError = 'Akkaunt yuklanmadi. Sahifani qayta ochib ko‘ring.';
        return;
      }
      const data = await res.json();
      signInConfigured = Boolean(data.configured);
      accountError = data.blocked ? 'Bu akkaunt bloklangan. Admin bilan bog‘laning.' : '';
      if (data.user?.verified === true) {
        verifiedUser = data.user;
        setProfile(data.user);
        applyServerUserOverride({
          ...data.user,
          plan: data.plan,
          adminOverrideVersion: data.adminOverrideVersion,
          forceApply: true,
        });
      } else if (readProfile() && !getStoredUser()) {
        clearProfile();
      }
    } catch {
      accountError = 'Kirish xizmatiga ulanib bo‘lmadi.';
      // Local demo profiles remain usable when the account service cannot be reached.
    } finally {
      loaded = true;
      notifyAuth();
    }
  })();
  return accountRequest;
}

export function useAuth() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [canSignIn, setCanSignIn] = useState(false);
  const [signInError, setSignInError] = useState('');

  useEffect(() => {
    const sync = () => {
      setUser(getStoredUser());
      setIsLoaded(loaded);
      setCanSignIn(signInConfigured);
      setSignInError(accountError);
    };
    window.addEventListener('yu_auth_updated', sync);
    sync();
    void loadAccount();
    return () => window.removeEventListener('yu_auth_updated', sync);
  }, []);

  const login = (profile: UserProfile) => {
    if (verifiedUser || !profile.id.startsWith('yu-demo-')) return;
    setProfile(profile);
    notifyAuth();
    sound.playSuccess();
  };

  const logout = async () => {
    if (verifiedUser) {
      try {
        const res = await fetch('/api/account', { method: 'DELETE' });
        if (!res.ok) throw new Error('Sign out failed');
      } catch {
        sound.playError();
        return;
      }
    }
    verifiedUser = null;
    clearProfile();
    notifyAuth();
    sound.playClick();
  };

  return { user, isLoaded, canSignIn, signInError, isStudent: user?.role === 'student', isTeacher: user?.role === 'teacher', login, logout };
}
