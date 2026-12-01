import { NextRequest, NextResponse } from 'next/server';
import { getTelemetryState } from '@/lib/platform-telemetry';

export const dynamic = 'force-dynamic';

// Public GET returns ONLY high-level aggregate numbers (never private user lists or admin logs)
export async function GET() {
  const stats = getTelemetryState();
  return NextResponse.json({
    success: true,
    stats: {
      activeStudents: stats.activeStudents,
      testsCompleted: stats.testsCompleted,
      questionsSolved: stats.questionsSolved,
      averageSatisfactionRate: stats.averageSatisfactionRate,
      lastUpdated: new Date().toISOString(),
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;
    const stats = getTelemetryState();

    if (action === 'increment_test') {
      stats.testsCompleted += 1;
      stats.questionsSolved += Number(body.count) || 40;
      if (body.exam === 'IELTS') stats.ieltsTestsCompleted += 1;
      else stats.satTestsCompleted += 1;
      if (body.bonus3000) stats.grandmasterBonuses += 1;

      if (body.title) {
        stats.recentTests.unshift({
          id: 't-' + Date.now(),
          studentName: String(body.studentName || 'Mehmon O‘quvchi'),
          studentEmail: String(body.studentEmail || 'guest@yuacademy.uz'),
          title: String(body.title),
          exam: body.exam === 'IELTS' ? 'IELTS' : 'SAT',
          category: String(body.category || 'general'),
          scoreDisplay: String(body.scoreDisplay || ''),
          percentage: Number(body.percentage) || 0,
          wrong: Number(body.wrong) || 0,
          bonus3000: Boolean(body.bonus3000),
          timestamp: Date.now(),
        });
        stats.recentTests = stats.recentTests.slice(0, 50);
      }
    } else if (action === 'new_student') {
      if (body.role === 'teacher') stats.activeTeachers += 1;
      else stats.activeStudents += 1;

      if (body.email) {
        const exists = stats.recentUsers.some((u) => u.email === body.email);
        if (!exists) {
          stats.recentUsers.unshift({
            id: String(body.id || 'u-' + Date.now()),
            name: String(body.name || 'Yangi Foydalanuvchi'),
            email: String(body.email),
            role: body.role === 'teacher' ? 'teacher' : 'student',
            targetExam: String(body.targetExam || 'BOTH'),
            xp: Number(body.xp) || 1450,
            joinedAt: new Date().toLocaleDateString('uz-UZ'),
          });
          stats.recentUsers = stats.recentUsers.slice(0, 50);
        }
      }
    } else if (action === 'shadowing_done') {
      stats.shadowingCompleted += 1;
    }

    stats.lastUpdated = new Date().toISOString();

    return NextResponse.json({
      success: true,
      stats: {
        activeStudents: stats.activeStudents,
        testsCompleted: stats.testsCompleted,
        questionsSolved: stats.questionsSolved,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
