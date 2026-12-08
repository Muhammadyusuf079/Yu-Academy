import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export interface TelemetryTestEvent {
  id: string;
  studentName: string;
  studentEmail: string;
  title: string;
  exam: 'SAT' | 'IELTS';
  category: string;
  scoreDisplay: string;
  percentage: number;
  wrong: number;
  bonus3000: boolean;
  timestamp: number;
}

export interface TelemetryUser {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher';
  plan?: 'free' | 'plus' | 'pro' | 'premium';
  targetExam?: string;
  xp: number;
  streak?: number;
  testsUsedCount?: number;
  shadowingUsedCount?: number;
  aiSpeakingUsed?: number;
  certDownloadsUsed?: number;
  dailyChallengesUsed?: number;
  joinedAt: string;
  lastSeen?: string;
  isBlocked?: boolean;
  adminOverrideVersion?: number;
}

export interface TelemetryCustomPackage {
  id: string;
  name: string;
  category: string;
  questionsCount: number;
  status: 'Active' | 'Paused';
  createdAt: string;
}

export interface TelemetryAuditEntry {
  id: string;
  action: string;
  detail: string;
  timestamp: string;
}

export interface PlatformTelemetryState {
  activeStudents: number;
  activeTeachers: number;
  testsCompleted: number;
  satTestsCompleted: number;
  ieltsTestsCompleted: number;
  questionsSolved: number;
  shadowingCompleted: number;
  grandmasterBonuses: number;
  averageSatisfactionRate: string;
  certifiedScholars: number;
  recentTests: TelemetryTestEvent[];
  recentUsers: TelemetryUser[];
  customPackages: TelemetryCustomPackage[];
  adminAuditLog: TelemetryAuditEntry[];
  platformBanner?: string;
  lastUpdated: string;
}

const LOCAL_DATA_DIR = path.join(process.cwd(), '.data');
const LOCAL_TELEMETRY_FILE = path.join(LOCAL_DATA_DIR, 'yu-telemetry.json');
const TMP_TELEMETRY_FILE = path.join(os.tmpdir(), 'yu-academy-telemetry.json');
const KV_KEY = 'yu_academy_telemetry_v2';

const globalForTelemetry = globalThis as unknown as {
  __yuTelemetry?: PlatformTelemetryState;
};

export function isKvConfigured(): boolean {
  return Boolean(getKvConfig());
}

function getKvConfig(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return { url: url.replace(/\/$/, ''), token };
  return null;
}

function createEmptyTelemetry(): PlatformTelemetryState {
  return {
    activeStudents: 0,
    activeTeachers: 0,
    testsCompleted: 0,
    satTestsCompleted: 0,
    ieltsTestsCompleted: 0,
    questionsSolved: 0,
    shadowingCompleted: 0,
    grandmasterBonuses: 0,
    averageSatisfactionRate: '100%',
    certifiedScholars: 0,
    recentTests: [],
    recentUsers: [],
    customPackages: [
      { id: 'pkg-1', name: 'Digital SAT Official Bluebook Mock 2026 #1', questionsCount: 44, status: 'Active', category: 'SAT Math Extreme', createdAt: '2026-12-01' },
      { id: 'pkg-2', name: 'Digital SAT Reading & Writing Hard Module 2', questionsCount: 54, status: 'Active', category: 'SAT RW Hard', createdAt: '2026-12-01' },
      { id: 'pkg-3', name: 'Cambridge IELTS 19 Academic Reading Band 9', questionsCount: 40, status: 'Active', category: 'IELTS Reading', createdAt: '2026-12-01' },
      { id: 'pkg-4', name: 'Cambridge IELTS 19 Hard Listening Distractor Sim', questionsCount: 40, status: 'Active', category: 'IELTS Listening', createdAt: '2026-12-01' },
      { id: 'pkg-5', name: 'IELTS Writing Task 1 & 2 Band 9 Precision Drill', questionsCount: 15, status: 'Active', category: 'IELTS Writing', createdAt: '2026-12-01' },
    ],
    adminAuditLog: [],
    platformBanner: '',
    lastUpdated: new Date().toISOString(),
  };
}

function normalizeState(parsed: any): PlatformTelemetryState {
  const defaults = createEmptyTelemetry();
  const recentUsers: TelemetryUser[] = Array.isArray(parsed?.recentUsers) ? parsed.recentUsers : [];
  return {
    ...defaults,
    ...parsed,
    recentUsers,
    recentTests: Array.isArray(parsed?.recentTests) ? parsed.recentTests : [],
    customPackages: Array.isArray(parsed?.customPackages) ? parsed.customPackages : defaults.customPackages,
    adminAuditLog: Array.isArray(parsed?.adminAuditLog) ? parsed.adminAuditLog : [],
    activeStudents: recentUsers.filter((u) => u.role !== 'teacher').length,
    activeTeachers: recentUsers.filter((u) => u.role === 'teacher').length,
  };
}

function loadTelemetryFromDisk(): PlatformTelemetryState | null {
  for (const file of [LOCAL_TELEMETRY_FILE, TMP_TELEMETRY_FILE]) {
    try {
      if (fs.existsSync(file)) {
        const raw = fs.readFileSync(file, 'utf8');
        if (raw) return normalizeState(JSON.parse(raw));
      }
    } catch {}
  }
  return null;
}

export function saveTelemetryState(state: PlatformTelemetryState): void {
  globalForTelemetry.__yuTelemetry = state;
  const payload = JSON.stringify(state, null, 2);
  try {
    if (!fs.existsSync(LOCAL_DATA_DIR)) {
      fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(LOCAL_TELEMETRY_FILE, payload, 'utf8');
    return;
  } catch {}
  try {
    fs.writeFileSync(TMP_TELEMETRY_FILE, payload, 'utf8');
  } catch {}
}

export async function getTelemetryStateAsync(): Promise<PlatformTelemetryState> {
  const kv = getKvConfig();
  if (kv) {
    try {
      const res = await fetch(`${kv.url}/get/${KV_KEY}`, {
        headers: { Authorization: `Bearer ${kv.token}` },
        cache: 'no-store',
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.result) {
          let parsed: any = data.result;
          // Unwrap up to two string layers safely in case older double-encoded payloads exist
          for (let i = 0; i < 2 && typeof parsed === 'string'; i++) {
            parsed = JSON.parse(parsed);
          }
          if (parsed && typeof parsed === 'object') {
            const normalized = normalizeState(parsed);
            globalForTelemetry.__yuTelemetry = normalized;
            return normalized;
          }
        }
      }
    } catch {}
  }
  return getTelemetryState();
}

export async function saveTelemetryStateAsync(state: PlatformTelemetryState): Promise<void> {
  globalForTelemetry.__yuTelemetry = state;
  saveTelemetryState(state);
  const kv = getKvConfig();
  if (kv) {
    try {
      await fetch(kv.url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${kv.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(['SET', KV_KEY, JSON.stringify(state)]),
      });
    } catch {}
  }
}

export function appendAuditLog(state: PlatformTelemetryState, action: string, detail: string): void {
  state.adminAuditLog.unshift({
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action,
    detail,
    timestamp: new Date().toISOString(),
  });
  state.adminAuditLog = state.adminAuditLog.slice(0, 50);
}

export function getTelemetryState(): PlatformTelemetryState {
  // Always prefer fresh disk state so separate serverless route bundles share edits
  const fromDisk = loadTelemetryFromDisk();
  if (fromDisk) {
    globalForTelemetry.__yuTelemetry = fromDisk;
    return fromDisk;
  }
  if (!globalForTelemetry.__yuTelemetry) {
    globalForTelemetry.__yuTelemetry = createEmptyTelemetry();
  }
  return globalForTelemetry.__yuTelemetry;
}
