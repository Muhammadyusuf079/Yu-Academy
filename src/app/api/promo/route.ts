import { isSameOrigin } from '@/lib/request-origin';
import { NextRequest, NextResponse } from 'next/server';
import { getAccountSession } from '@/lib/account-server';
import {
  TelemetryConflictError, getTelemetryStateAsync,
  saveTelemetryStateAsync,
  appendAuditLog,
} from '@/lib/platform-telemetry';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    if (!isSameOrigin(request)) {
      return NextResponse.json({ success: false, error: 'So‘rov rad etildi.' }, { status: 403 });
    }
    const session = await getAccountSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Avval akkauntingizga kiring.' }, { status: 401 });
    }
    const body = await request.json().catch(() => null);
    const promoCode = typeof body?.code === 'string' ? body.code.trim().toUpperCase() : '';
    if (!/^[A-Z0-9_-]{3,64}$/.test(promoCode)) {
      return NextResponse.json({ success: false, error: 'Promo-kodni tekshirib, qaytadan kiriting.' }, { status: 400 });
    }
    const stats = await getTelemetryStateAsync();
    const user = stats.recentUsers.find((entry) => entry.accountId === session.userId);
    if (!user || user.isBlocked) {
      return NextResponse.json({ success: false, error: 'Akkauntga kirish cheklangan.' }, { status: 403 });
    }
    const email = user.email;
    const promo = stats.promoCodes.find((p) => p.code.toUpperCase() === promoCode);

    if (!promo || !promo.active) {
      return NextResponse.json(
        { success: false, error: "Bunday faol promo-kod topilmadi yoki muddati tugagan." },
        { status: 404 }
      );
    }
    if (promo.usedCount >= promo.maxUses) {
      return NextResponse.json(
        { success: false, error: "Bu promo-kod limiti to'lib bo'lgan." },
        { status: 400 }
      );
    }
    if (Array.isArray(promo.usedBy) && (promo.usedBy.includes(session.userId) || promo.usedBy.includes(email))) {
      return NextResponse.json(
        { success: false, error: "Siz ushbu promo-koddan allaqachon foydalangansiz." },
        { status: 400 }
      );
    }

    let rewardDescription = '';
    if (promo.rewardType === 'plan' && promo.plan) {
      const plans = ['free', 'plus', 'pro', 'premium'];
      if (plans.indexOf(user.plan || 'free') > plans.indexOf(promo.plan)) {
        return NextResponse.json({ success: false, error: 'Sizda ushbu mukofotdan yuqori tarif bor.' }, { status: 400 });
      }
      user.plan = promo.plan;
      rewardDescription = `${promo.plan.toUpperCase()} tarifi faollashtirildi!`;
    } else {
      const bonus = Math.max(100, Number(promo.bonusXp) || 1000);
      user.xp = Math.max(0, (user.xp || 0) + bonus);
      rewardDescription = `+${bonus.toLocaleString()} XP qo'shildi!`;
    }

    user.adminOverrideVersion = Date.now();
    user.lastSeen = new Date().toISOString();
    promo.usedCount += 1;
    promo.usedBy = [...(promo.usedBy || []), session.userId];

    stats.activeStudents = stats.recentUsers.filter((u) => u.role !== 'teacher').length;
    stats.activeTeachers = stats.recentUsers.filter((u) => u.role === 'teacher').length;
    stats.lastUpdated = new Date().toISOString();
    appendAuditLog(stats, 'PROMO_REDEEM', `${email} -> ${promo.code} (${rewardDescription})`);
    await saveTelemetryStateAsync(stats);

    return NextResponse.json({
      success: true,
      rewardDescription,
      user: {
        email: user.email,
        xp: user.xp,
        plan: user.plan || 'free',
        role: user.role,
        isBlocked: Boolean(user.isBlocked),
        adminOverrideVersion: user.adminOverrideVersion,
      },
    });
  } catch (error: unknown) {
    if (error instanceof TelemetryConflictError) {
      return NextResponse.json({ success: false, error: 'Ma’lumotlar yangilandi. Qayta urinib ko‘ring.' }, { status: 409 });
    }
    console.error('Telemetry request failed:', error);
    return NextResponse.json({ success: false, error: 'Ma’lumotlarni saqlash yoki olishda xatolik yuz berdi.' }, { status: 503 });
  }
}
