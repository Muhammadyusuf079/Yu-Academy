import { NextRequest, NextResponse } from 'next/server';
import { getTelemetryStateAsync, saveTelemetryStateAsync } from '@/lib/platform-telemetry';

export const dynamic = 'force-dynamic';

// Public GET never exposes registered user counts (admin-only via /api/admin)
export async function GET() {
  const stats = await getTelemetryStateAsync();
  return NextResponse.json({
    success: true,
    stats: {
      testsCompleted: stats.testsCompleted,
      questionsSolved: stats.questionsSolved,
      platformBanner: stats.platformBanner || '',
      lastUpdated: new Date().toISOString(),
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;
    const stats = await getTelemetryStateAsync();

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
      const normalizedEmail = String(body.email || '').trim().toLowerCase();
      if (normalizedEmail) {
        const existingIdx = stats.recentUsers.findIndex(
          (u) => u.email.toLowerCase() === normalizedEmail
        );
        if (existingIdx === -1) {
          const isTeacher = body.role === 'teacher';
          const validPlan = ['free', 'plus', 'pro', 'premium'].includes(body.plan) ? body.plan : 'free';
          stats.recentUsers.unshift({
            id: String(body.id || 'u-' + Date.now()),
            name: String(body.name || 'Yangi Foydalanuvchi').trim(),
            email: normalizedEmail,
            role: isTeacher ? 'teacher' : 'student',
            plan: validPlan,
            targetExam: String(body.targetExam || 'BOTH'),
            xp: Number(body.xp) || 250,
            joinedAt: new Date().toLocaleDateString('uz-UZ'),
          });
        } else {
          const prev = stats.recentUsers[existingIdx];
          const validPlan = ['free', 'plus', 'pro', 'premium'].includes(body.plan) ? body.plan : prev.plan || 'free';
          stats.recentUsers[existingIdx] = {
            ...prev,
            name: body.name ? String(body.name).trim() : prev.name,
            role: body.role === 'teacher' ? 'teacher' : body.role === 'student' ? 'student' : prev.role,
            plan: validPlan,
            targetExam: body.targetExam ? String(body.targetExam) : prev.targetExam,
            xp: typeof body.xp === 'number' ? Math.max(prev.xp || 0, body.xp) : prev.xp,
          };
        }
        stats.activeStudents = stats.recentUsers.filter((u) => u.role !== 'teacher').length;
        stats.activeTeachers = stats.recentUsers.filter((u) => u.role === 'teacher').length;
      }
    } else if (action === 'shadowing_done') {
      stats.shadowingCompleted += 1;
    }

    stats.lastUpdated = new Date().toISOString();
    await saveTelemetryStateAsync(stats);

    return NextResponse.json({
      success: true,
      stats: {
        testsCompleted: stats.testsCompleted,
        questionsSolved: stats.questionsSolved,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
