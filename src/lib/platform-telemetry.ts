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
  targetExam?: string;
  xp: number;
  joinedAt: string;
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
    return {
      ...createEmptyTelemetry(),
      ...parsed,
      recentUsers,
      recentTests: Array.isArray(parsed.recentTests) ? parsed.recentTests : [],
      activeStudents: Math.max(students, Number(parsed.activeStudents) || 0),
      activeTeachers: Math.max(teachers, Number(parsed.activeTeachers) || 0),
    };
  } catch {
    return null;
  }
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
