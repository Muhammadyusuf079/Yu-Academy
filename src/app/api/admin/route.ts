import { NextRequest, NextResponse } from 'next/server';
import { getTelemetryState } from '@/lib/platform-telemetry';

export const dynamic = 'force-dynamic';

function getAdminCode(): string {
  return process.env.ADMIN_ACCESS_CODE || 'YU-ADMIN-2026';
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const submittedCode = String(body?.code || '').trim();

    if (!submittedCode || submittedCode !== getAdminCode()) {
      return NextResponse.json(
        { success: false, error: "Admin kodi noto'g'ri! Kirish rad etildi." },
        { status: 401 }
      );
    }

    const stats = getTelemetryState();
    const rawQuery = String(body?.query || '').trim().toLowerCase();
    const matchedUsers = rawQuery
      ? stats.recentUsers.filter(
          (u) =>
            u.name.toLowerCase().includes(rawQuery) ||
            u.email.toLowerCase().includes(rawQuery) ||
            u.id.toLowerCase().includes(rawQuery) ||
            (u.targetExam || '').toLowerCase().includes(rawQuery)
        )
      : stats.recentUsers;

    return NextResponse.json({
      success: true,
      authorized: true,
      matchedUsers,
      stats: {
        ...stats,
        lastUpdated: new Date().toISOString(),
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Server error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
