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

const globalForTelemetry = globalThis as unknown as {
  __yuTelemetry?: PlatformTelemetryState;
};

function createInitialTelemetry(): PlatformTelemetryState {
  return {
    activeStudents: 1458,
    activeTeachers: 64,
    testsCompleted: 12840,
    satTestsCompleted: 7420,
    ieltsTestsCompleted: 5420,
    questionsSolved: 418920,
    shadowingCompleted: 6310,
    grandmasterBonuses: 189,
    averageSatisfactionRate: '99.4%',
    certifiedScholars: 842,
    recentTests: [
      {
        id: 'seed-t-1',
        studentName: 'Shohruh Bekmirzayev',
        studentEmail: 'shohruh@yuacademy.uz',
        title: 'Digital SAT Math Adaptive Hard Module 2 Drill #1',
        exam: 'SAT',
        category: 'sat_math',
        scoreDisplay: '780 / 800',
        percentage: 95,
        wrong: 2,
        bonus3000: true,
        timestamp: Date.now() - 1000 * 60 * 18,
      },
      {
        id: 'seed-t-2',
        studentName: 'Madina Karimova',
        studentEmail: 'madina@yuacademy.uz',
        title: 'Cambridge IELTS 19 Academic Reading Test #1',
        exam: 'IELTS',
        category: 'ielts_reading',
        scoreDisplay: 'Band 8.5 / 9.0',
        percentage: 92,
        wrong: 3,
        bonus3000: true,
        timestamp: Date.now() - 1000 * 60 * 42,
      },
      {
        id: 'seed-t-3',
        studentName: 'Bobur Mirzayev',
        studentEmail: 'bobur@yuacademy.uz',
        title: 'Cambridge IELTS 19 Hard Listening Simulation #1',
        exam: 'IELTS',
        category: 'ielts_listening',
        scoreDisplay: 'Band 8.0 / 9.0',
        percentage: 85,
        wrong: 6,
        bonus3000: false,
        timestamp: Date.now() - 1000 * 60 * 95,
      },
    ],
    recentUsers: [
      {
        id: 'usr-1',
        name: 'Shohruh Bekmirzayev',
        email: 'shohruh@yuacademy.uz',
        role: 'student',
        targetExam: 'BOTH',
        xp: 7850,
        joinedAt: '2026-11-28',
      },
      {
        id: 'usr-2',
        name: 'Ustoz Jasur Aliyev',
        email: 'jasur@yuacademy.uz',
        role: 'teacher',
        targetExam: 'SAT',
        xp: 12400,
        joinedAt: '2026-11-20',
      },
      {
        id: 'usr-3',
        name: 'Madina Karimova',
        email: 'madina@yuacademy.uz',
        role: 'student',
        targetExam: 'IELTS',
        xp: 6200,
        joinedAt: '2026-11-29',
      },
    ],
    lastUpdated: new Date().toISOString(),
  };
}

export function getTelemetryState(): PlatformTelemetryState {
  if (!globalForTelemetry.__yuTelemetry) {
    globalForTelemetry.__yuTelemetry = createInitialTelemetry();
  }
  return globalForTelemetry.__yuTelemetry;
}
