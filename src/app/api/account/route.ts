import { isSameOrigin } from '@/lib/request-origin';
import { clerkClient } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import { getAccountSession, isAccountSignInConfigured, mergeVerifiedAccount } from '@/lib/account-server';
import { getTelemetryStateAsync, saveTelemetryStateAsync, TelemetryConflictError } from '@/lib/platform-telemetry';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ configured: isAccountSignInConfigured() });
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  }

  try {
    const session = await getAccountSession();
    if (!session) return NextResponse.json({ user: null, configured: isAccountSignInConfigured() });

    const client = await clerkClient();
    const identity = await client.users.getUser(session.userId);

    for (let attempt = 0; attempt < 3; attempt++) {
      const state = await getTelemetryStateAsync();
      const user = mergeVerifiedAccount(state, identity);
      if (!user || user.isBlocked) return NextResponse.json({ user: null, configured: true, blocked: Boolean(user?.isBlocked) });
      user.lastSeen = new Date().toISOString();
      state.activeStudents = state.recentUsers.filter((entry) => entry.role === 'student').length;
      state.activeTeachers = state.recentUsers.filter((entry) => entry.role === 'teacher').length;
      try {
        await saveTelemetryStateAsync(state);
        return NextResponse.json({
          configured: true,
          user: {
            id: user.accountId,
            name: user.name,
            email: user.email,
            role: user.role,
            xp: user.xp,
            targetExam: user.targetExam,
            joinedDate: user.joinedAt,
            verified: true,
          },
          plan: user.plan || 'free',
          adminOverrideVersion: user.adminOverrideVersion || 0,
        });
      } catch (error) {
        if (!(error instanceof TelemetryConflictError)) throw error;
      }
    }
  } catch (error) {
    console.error('Account synchronization failed:', error);
  }
  return NextResponse.json({ error: 'Akkauntni yuklab bo‘lmadi.' }, { status: 503 });
}

export async function DELETE(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  }
  try {
    const session = await getAccountSession();
    if (session) {
      const client = await clerkClient();
      await client.sessions.revokeSession(session.sessionId);
    }
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Akkauntdan chiqib bo‘lmadi.' }, { status: 503 });
  }
}
