import { isSameOrigin } from '@/lib/request-origin';
import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getAccountSession } from '@/lib/account-server';
import { getTelemetryStateAsync, saveTelemetryStateAsync, TelemetryConflictError } from '@/lib/platform-telemetry';

export const dynamic = 'force-dynamic';

function count(input: unknown, max: number): number {
  return typeof input === 'number' && Number.isFinite(input)
    ? Math.max(0, Math.min(max, Math.round(input))) : 0;
}

export async function GET() {
  try {
    const stats = await getTelemetryStateAsync();
    const { testsCompleted, questionsSolved, platformBanner, lastUpdated } = stats;
    return NextResponse.json({ success: true, stats: { testsCompleted, questionsSolved, platformBanner, lastUpdated } });
  } catch {
    return NextResponse.json({ success: false }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ success: false }, { status: 403 });
  }

  try {
    const session = await getAccountSession();
    if (!session) return NextResponse.json({ success: false }, { status: 401 });
    const body = await request.json().catch(() => null);
    if (!body || !['increment_test', 'sync_user_state', 'shadowing_done'].includes(body.action)) {
      return NextResponse.json({ success: false }, { status: 400 });
    }

    for (let attempt = 0; attempt < 3; attempt++) {
      const stats = await getTelemetryStateAsync();
      const user = stats.recentUsers.find((entry) => entry.accountId === session.userId);
      if (!user || user.isBlocked) return NextResponse.json({ success: false }, { status: 403 });

      const serverVersion = user.adminOverrideVersion || 0;
      const serverOverride = serverVersion !== count(body.clientOverrideVersion, Number.MAX_SAFE_INTEGER)
        ? { xp: user.xp, role: user.role, plan: user.plan || 'free', isBlocked: Boolean(user.isBlocked), adminOverrideVersion: serverVersion }
        : null;
      if (body.action === 'sync_user_state' && !serverOverride) {
        user.xp = typeof body.xp === 'number' ? count(body.xp, 100000000) : user.xp;
        user.streak = count(body.streak, 36500);
        user.testsUsedCount = Math.max(user.testsUsedCount || 0, count(body.testsUsedCount, 100000));
        user.shadowingUsedCount = Math.max(user.shadowingUsedCount || 0, count(body.shadowingUsedCount, 100000));
        user.aiSpeakingUsed = Math.max(user.aiSpeakingUsed || 0, count(body.aiSpeakingUsed, 100000));
        user.dailyChallengesUsed = Math.max(user.dailyChallengesUsed || 0, count(body.dailyChallengesUsed, 100000));
      } else if (body.action === 'increment_test') {
        const exam = (['SAT', 'IELTS', 'CEFR', 'TOEFL'] as const).find((value) => value === body.exam);
        if (!exam) return NextResponse.json({ success: false }, { status: 400 });
        stats.testsCompleted++;
        stats.questionsSolved += count(body.count, 200);
        if (exam === 'IELTS') stats.ieltsTestsCompleted++;
        if (exam === 'SAT') stats.satTestsCompleted++;
        if (body.bonus3000 === true) stats.grandmasterBonuses++;
        if (typeof body.title === 'string') {
          stats.recentTests.unshift({
            id: randomUUID(), studentName: user.name, studentEmail: user.email,
            title: body.title.slice(0, 200), exam, category: String(body.category || 'general').slice(0, 80),
            scoreDisplay: String(body.scoreDisplay || '').slice(0, 80), percentage: count(body.percentage, 100),
            wrong: count(body.wrong, 200), bonus3000: body.bonus3000 === true, timestamp: Date.now(),
          });
          stats.recentTests = stats.recentTests.slice(0, 60);
        }
      } else if (body.action === 'shadowing_done') {
        stats.shadowingCompleted++;
      }
      user.lastSeen = new Date().toISOString();
      stats.lastUpdated = user.lastSeen;
      try {
        await saveTelemetryStateAsync(stats);
        return NextResponse.json({ success: true, serverOverride, stats: {
          testsCompleted: stats.testsCompleted, questionsSolved: stats.questionsSolved, platformBanner: stats.platformBanner || '',
        } });
      } catch (error) {
        if (!(error instanceof TelemetryConflictError)) throw error;
      }
    }
    return NextResponse.json({ success: false }, { status: 409 });
  } catch (error) {
    console.error('Telemetry request failed:', error);
    return NextResponse.json({ success: false }, { status: 503 });
  }
}
