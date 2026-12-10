'use client';

import { getStoredUser } from '@/lib/auth-store';

type HistoryKind = 'test' | 'shadowing';

function historyKey(kind: HistoryKind) {
  const account = getStoredUser();
  const base = `yu_${kind}_history`;
  return account ? `${base}:${account.id}` : base;
}

export function readPracticeHistory<T>(kind: HistoryKind): T[] {
  try {
    const entries = JSON.parse(localStorage.getItem(historyKey(kind)) || '[]');
    return Array.isArray(entries) ? entries : [];
  } catch {
    return [];
  }
}

export function savePracticeResult<T>(kind: HistoryKind, result: T) {
  try {
    const entries = [result, ...readPracticeHistory<T>(kind)].slice(0, 50);
    localStorage.setItem(historyKey(kind), JSON.stringify(entries));
    window.dispatchEvent(new CustomEvent(`yu_${kind}_history_updated`, { detail: entries }));
  } catch {}
}
