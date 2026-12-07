import fs from 'node:fs';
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
  joinedAt: string;
  isBlocked?: boolean;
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

const DATA_DIR = path.join(process.cwd(), '.data');
const TELEMETRY_FILE = path.join(DATA_DIR, 'yu-telemetry.json');

const globalForTelemetry = globalThis as unknown as {
  __yuTelemetry?: PlatformTelemetryState;
};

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

function loadTelemetryFromDisk(): PlatformTelemetryState | null {
  try {
    if (!fs.existsSync(TELEMETRY_FILE)) return null;
    const raw = fs.readFileSync(TELEMETRY_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    const recentUsers: TelemetryUser[] = Array.isArray(parsed.recentUsers) ? parsed.recentUsers : [];
    const students = recentUsers.filter((u) => u.role !== 'teacher').length;
    const teachers = recentUsers.filter((u) => u.role === 'teacher').length;
    const defaults = createEmptyTelemetry();
    return {
      ...defaults,
      ...parsed,
      recentUsers,
      recentTests: Array.isArray(parsed.recentTests) ? parsed.recentTests : [],
      customPackages: Array.isArray(parsed.customPackages) ? parsed.customPackages : defaults.customPackages,
      adminAuditLog: Array.isArray(parsed.adminAuditLog) ? parsed.adminAuditLog : [],
      activeStudents: students,
      activeTeachers: teachers,
    };
  } catch {
    return null;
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

export function saveTelemetryState(state: PlatformTelemetryState): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(TELEMETRY_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch {}
}

export function getTelemetryState(): PlatformTelemetryState {
  if (!globalForTelemetry.__yuTelemetry) {
    globalForTelemetry.__yuTelemetry = loadTelemetryFromDisk() || createEmptyTelemetry();
  }
  return globalForTelemetry.__yuTelemetry;
}
