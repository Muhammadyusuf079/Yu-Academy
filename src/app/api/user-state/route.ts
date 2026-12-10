import { NextResponse } from 'next/server';
import { getAccountSession } from '@/lib/account-server';
import { getTelemetryStateAsync } from '@/lib/platform-telemetry';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getAccountSession();
    const stats = await getTelemetryStateAsync();
    const user = session && stats.recentUsers.find((entry) => entry.accountId === session.userId);
    const platformBanner = stats.platformBanner || '';
    if (!user) return NextResponse.json({ success: true, found: false, platformBanner });

    return NextResponse.json({
      success: true,
      found: true,
      user: {
        email: user.email,
        name: user.name,
        role: user.role,
        plan: user.plan || 'free',
        xp: user.xp,
        isBlocked: Boolean(user.isBlocked),
        adminOverrideVersion: user.adminOverrideVersion || 0,
      },
      platformBanner,
    });
  } catch (error) {
    console.error('Account data unavailable:', error);
    return NextResponse.json({ success: false, error: 'Akkaunt ma’lumotlari yuklanmadi.' }, { status: 503 });
  }
}
