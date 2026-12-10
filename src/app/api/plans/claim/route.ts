import { NextRequest, NextResponse } from 'next/server';
import { getAccountSession } from '@/lib/account-server';
import { getPlanXpClaim, isXpPlan } from '@/lib/plan-xp';
import { isSameOrigin } from '@/lib/request-origin';
import {
  appendAuditLog, getTelemetryStateAsync, isKvConfigured, saveTelemetryStateAsync, TelemetryConflictError,
} from '@/lib/platform-telemetry';

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'So‘rov rad etildi.' }, { status: 403 });
  }

  try {
    const session = await getAccountSession();
    if (!session) return NextResponse.json({ error: 'Avval akkauntingizga kiring.' }, { status: 401 });
    if (process.env.VERCEL === '1' && !isKvConfigured()) {
      return NextResponse.json({ error: 'XP orqali faollashtirish xizmati hali sozlanmagan.' }, { status: 503 });
    }

    const body = await request.json().catch(() => null);
    const plan = body?.plan;
    if (!isXpPlan(plan)) return NextResponse.json({ error: 'Tarif topilmadi.' }, { status: 400 });

    for (let attempt = 0; attempt < 3; attempt++) {
      const state = await getTelemetryStateAsync();
      const user = state.recentUsers.find((entry) => entry.accountId === session.userId);
      if (!user || user.isBlocked) return NextResponse.json({ error: 'Akkauntga kirish cheklangan.' }, { status: 403 });

      const result = getPlanXpClaim(user.plan || 'free', user.xp, plan);
      if (result.status === 'already-covered') {
        return NextResponse.json({ error: 'Sizda shu tarif yoki undan yuqori tarif faol.' }, { status: 409 });
      }
      if (result.status === 'insufficient-xp') {
        return NextResponse.json({
          error: 'XP yetarli emas.',
          balance: result.xp,
          cost: result.cost,
        }, { status: 422 });
      }

      user.xp = result.balance;
      user.plan = plan;
      user.adminOverrideVersion = Math.max(Date.now(), (user.adminOverrideVersion || 0) + 1);
      user.lastSeen = new Date().toISOString();
      state.lastUpdated = user.lastSeen;
      appendAuditLog(state, 'PLAN_XP', `${user.email} · ${plan.toUpperCase()} · ${result.cost} XP`);

      try {
        await saveTelemetryStateAsync(state);
        return NextResponse.json({
          success: true,
          user: {
            email: user.email, xp: user.xp, plan: user.plan, role: user.role,
            isBlocked: false, adminOverrideVersion: user.adminOverrideVersion,
          },
        });
      } catch (error) {
        if (!(error instanceof TelemetryConflictError)) throw error;
      }
    }
    return NextResponse.json({ error: 'Ma’lumot yangilandi. Qayta urinib ko‘ring.' }, { status: 409 });
  } catch (error) {
    console.error('XP plan claim failed:', error);
    return NextResponse.json({ error: 'Tarifni faollashtirib bo‘lmadi.' }, { status: 503 });
  }
}
