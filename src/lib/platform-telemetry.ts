import fs from 'node:fs';
import { randomUUID } from 'node:crypto';
import os from 'node:os';
import path from 'node:path';

export interface TelemetryTestEvent {
  id: string;
  studentName: string;
  studentEmail: string;
  title: string;
  exam: 'SAT' | 'IELTS' | 'CEFR' | 'TOEFL';
  category: string;
  scoreDisplay: string;
  percentage: number;
  wrong: number;
  bonus3000: boolean;
  timestamp: number;
}

export interface TelemetryUser {
  accountId?: string;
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

export interface TelemetryPromoCode {
  id: string;
  code: string;
  rewardType: 'plan' | 'xp';
  plan?: 'plus' | 'pro' | 'premium';
  bonusXp?: number;
  maxUses: number;
  usedCount: number;
  usedBy: string[];
  active: boolean;
  createdAt: string;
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
  recentTests: TelemetryTestEvent[];
  recentUsers: TelemetryUser[];
  customPackages: TelemetryCustomPackage[];
  promoCodes: TelemetryPromoCode[];
  adminAuditLog: TelemetryAuditEntry[];
  platformBanner?: string;
  lastUpdated: string;
}

const LOCAL_DATA_DIR = path.join(process.cwd(), '.data');
const LOCAL_TELEMETRY_FILE = path.join(LOCAL_DATA_DIR, 'yu-telemetry.json');
const TMP_TELEMETRY_FILE = path.join(os.tmpdir(), 'yu-academy-telemetry.json');
const KV_KEY = 'yu_academy_telemetry_v2';

const snapshots = new WeakMap<PlatformTelemetryState, string | null>();

export class TelemetryConflictError extends Error {}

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
    recentTests: [],
    recentUsers: [],
    customPackages: [
      { id: 'pkg-1', name: 'Digital SAT Official Bluebook Mock 2026 #1', questionsCount: 44, status: 'Active', category: 'SAT Math Extreme', createdAt: '2026-12-01' },
      { id: 'pkg-2', name: 'Digital SAT Reading & Writing Hard Module 2', questionsCount: 54, status: 'Active', category: 'SAT RW Hard', createdAt: '2026-12-01' },
      { id: 'pkg-3', name: 'Cambridge IELTS 19 Academic Reading Band 9', questionsCount: 40, status: 'Active', category: 'IELTS Reading', createdAt: '2026-12-01' },
      { id: 'pkg-4', name: 'Cambridge IELTS 19 Hard Listening Distractor Sim', questionsCount: 40, status: 'Active', category: 'IELTS Listening', createdAt: '2026-12-01' },
      { id: 'pkg-5', name: 'IELTS Writing Task 1 & 2 Band 9 Precision Drill', questionsCount: 15, status: 'Active', category: 'IELTS Writing', createdAt: '2026-12-01' },
    ],
    promoCodes: [],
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
    promoCodes: Array.isArray(parsed?.promoCodes) ? parsed.promoCodes : defaults.promoCodes,
    adminAuditLog: Array.isArray(parsed?.adminAuditLog) ? parsed.adminAuditLog : [],
    activeStudents: recentUsers.filter((u) => u.role !== 'teacher').length,
    activeTeachers: recentUsers.filter((u) => u.role === 'teacher').length,
  };
}

function readLocalTelemetry(): string | null {
  for (const file of [LOCAL_TELEMETRY_FILE, TMP_TELEMETRY_FILE]) {
    try {
      return fs.readFileSync(file, 'utf8');
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
  }
  return null;
}

function writeLocalTelemetry(file: string, payload: string): void {
  const tempFile = `${file}.${randomUUID()}.tmp`;
  try {
    fs.writeFileSync(tempFile, payload, { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tempFile, file);
  } finally {
    fs.rmSync(tempFile, { force: true });
  }
}

async function runKvCommand(
  kv: NonNullable<ReturnType<typeof getKvConfig>>,
  command: string[]
): Promise<unknown> {
  const res = await fetch(kv.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${kv.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw new Error('Telemetry storage unavailable');
  const data = await res.json();
  if (data.error || !('result' in data)) throw new Error('Telemetry storage command failed');
  return data.result;
}

export async function getTelemetryStateAsync(): Promise<PlatformTelemetryState> {
  const kv = getKvConfig();
  const raw = kv ? await runKvCommand(kv, ['GET', KV_KEY]) : readLocalTelemetry();
  if (raw !== null && typeof raw !== 'string') throw new Error('Invalid telemetry data');

  let parsed: unknown = raw;
  for (let i = 0; i < 2 && typeof parsed === 'string'; i++) {
    parsed = JSON.parse(parsed);
  }
  if (raw !== null && (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))) {
    throw new Error('Invalid telemetry data');
  }

  const state = normalizeState(parsed);
  snapshots.set(state, raw);
  return state;
}

export async function saveTelemetryStateAsync(state: PlatformTelemetryState): Promise<void> {
  const previous = snapshots.get(state);
  if (previous === undefined) throw new Error('Missing telemetry snapshot');
  const payload = JSON.stringify(state);
  const kv = getKvConfig();

  if (kv) {
    const script = `
      local previous = redis.call('GET', KEYS[1])
      if ARGV[1] == 'missing' then
        if previous then return 0 end
      elseif previous ~= ARGV[2] then
        return 0
      end
      redis.call('SET', KEYS[1], ARGV[3])
      return 1
    `;
    const saved = await runKvCommand(kv, [
      'EVAL', script, '1', KV_KEY, previous === null ? 'missing' : 'existing',
      previous ?? '', payload,
    ]);
    if (saved !== 1) throw new TelemetryConflictError();
  } else {
    if (readLocalTelemetry() !== previous) throw new TelemetryConflictError();
    try {
      fs.mkdirSync(LOCAL_DATA_DIR, { recursive: true, mode: 0o700 });
      writeLocalTelemetry(LOCAL_TELEMETRY_FILE, payload);
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (!code || !['EROFS', 'EACCES', 'EPERM'].includes(code) || fs.existsSync(LOCAL_TELEMETRY_FILE)) {
        throw error;
      }
      writeLocalTelemetry(TMP_TELEMETRY_FILE, payload);
    }
  }
  snapshots.set(state, payload);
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
