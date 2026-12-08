import { NextRequest, NextResponse } from 'next/server';
import { getTelemetryStateAsync, saveTelemetryStateAsync } from '@/lib/platform-telemetry';

export const dynamic = 'force-dynamic';

// Public GET never exposes registered user lists (admin-only via /api/admin)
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
    let serverOverride: Record<string, any> | null = null;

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
        stats.recentTests = stats.recentTests.slice(0, 60);
      }
    } else if (action === 'new_student' || action === 'sync_user_state') {
      const normalizedEmail = String(body.email || '').trim().toLowerCase();
      if (normalizedEmail) {
        const existingIdx = stats.recentUsers.findIndex(
          (u) => u.email.toLowerCase() === normalizedEmail
        );
        const validPlan = ['free', 'plus', 'pro', 'premium'].includes(body.plan) ? body.plan : undefined;
        const nowIso = new Date().toISOString();

        if (existingIdx === -1) {
          const isTeacher = body.role === 'teacher';
          stats.recentUsers.unshift({
            id: String(body.id || 'u-' + Date.now()),
            name: String(body.name || normalizedEmail.split('@')[0]).trim(),
            email: normalizedEmail,
            role: isTeacher ? 'teacher' : 'student',
            plan: validPlan || 'free',
            targetExam: String(body.targetExam || 'BOTH'),
            xp: typeof body.xp === 'number' ? Math.max(0, body.xp) : 250,
            streak: typeof body.streak === 'number' ? Math.max(0, body.streak) : 0,
            testsUsedCount: Number(body.testsUsedCount) || 0,
            shadowingUsedCount: Number(body.shadowingUsedCount) || 0,
            aiSpeakingUsed: Number(body.aiSpeakingUsed) || 0,
            certDownloadsUsed: Number(body.certDownloadsUsed) || 0,
            dailyChallengesUsed: Number(body.dailyChallengesUsed) || 0,
            joinedAt: new Date().toLocaleDateString('uz-UZ'),
            lastSeen: nowIso,
            adminOverrideVersion: 0,
          });
        } else {
          const prev = stats.recentUsers[existingIdx];
          const clientOverrideVer = Number(body.clientOverrideVersion) || 0;
          const serverAdminVer = prev.adminOverrideVersion || 0;

          if (serverAdminVer > clientOverrideVer) {
            // Admin modified this user since client's last sync: return authoritative server state to client!
            serverOverride = {
              xp: prev.xp,
              plan: prev.plan || 'free',
              role: prev.role,
              isBlocked: Boolean(prev.isBlocked),
              adminOverrideVersion: serverAdminVer,
            };
          } else if (action === 'new_student' && !body.forceClientOverwrite) {
            // On login/mount from another browser/device, do not wipe existing server XP/plan with fresh defaults!
            if (body.name) prev.name = String(body.name).trim();
            if (body.targetExam) prev.targetExam = String(body.targetExam);
            serverOverride = {
              xp: prev.xp,
              plan: prev.plan || 'free',
              role: prev.role,
              isBlocked: Boolean(prev.isBlocked),
              adminOverrideVersion: serverAdminVer,
            };
          } else {
            if (body.name) prev.name = String(body.name).trim();
            if (body.role === 'teacher' || body.role === 'student') prev.role = body.role;
            if (validPlan) prev.plan = validPlan;
            if (body.targetExam) prev.targetExam = String(body.targetExam);
            if (typeof body.xp === 'number' && !isNaN(body.xp)) prev.xp = Math.max(0, body.xp);
          }

          if (typeof body.streak === 'number' && !isNaN(body.streak)) prev.streak = Math.max(0, body.streak);
          if (typeof body.testsUsedCount === 'number') prev.testsUsedCount = Math.max(prev.testsUsedCount || 0, body.testsUsedCount);
          if (typeof body.shadowingUsedCount === 'number') prev.shadowingUsedCount = Math.max(prev.shadowingUsedCount || 0, body.shadowingUsedCount);
          if (typeof body.aiSpeakingUsed === 'number') prev.aiSpeakingUsed = Math.max(prev.aiSpeakingUsed || 0, body.aiSpeakingUsed);
          if (typeof body.certDownloadsUsed === 'number') prev.certDownloadsUsed = Math.max(prev.certDownloadsUsed || 0, body.certDownloadsUsed);
          if (typeof body.dailyChallengesUsed === 'number') prev.dailyChallengesUsed = Math.max(prev.dailyChallengesUsed || 0, body.dailyChallengesUsed);
          prev.lastSeen = nowIso;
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
      serverOverride,
      stats: {
        testsCompleted: stats.testsCompleted,
        questionsSolved: stats.questionsSolved,
        platformBanner: stats.platformBanner || '',
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
