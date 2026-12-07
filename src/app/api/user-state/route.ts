import { NextRequest, NextResponse } from 'next/server';
import { getTelemetryStateAsync } from '@/lib/platform-telemetry';

export const dynamic = 'force-dynamic';

/**
 * Returns ONLY the requested user's own account fields (xp, plan, role, isBlocked, adminOverrideVersion)
 * so any Admin changes made in the Admin Panel automatically sync back to that user's live session.
 */
export async function GET(request: NextRequest) {
  try {
    const email = (request.nextUrl.searchParams.get('email') || '').trim().toLowerCase();
    const stats = await getTelemetryStateAsync();

    if (!email) {
      return NextResponse.json({
        success: true,
        found: false,
        platformBanner: stats.platformBanner || '',
      });
    }

    const user = stats.recentUsers.find((u) => u.email.toLowerCase() === email);
    if (!user) {
      return NextResponse.json({
        success: true,
        found: false,
        platformBanner: stats.platformBanner || '',
      });
    }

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
      platformBanner: stats.platformBanner || '',
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
