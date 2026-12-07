import { NextRequest, NextResponse } from 'next/server';
import { getTelemetryState, saveTelemetryState, appendAuditLog } from '@/lib/platform-telemetry';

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
    const action = String(body?.action || 'verify');
    let actionMessage: string | null = null;

    if (action === 'update_user') {
      const targetEmail = String(body?.email || '').trim().toLowerCase();
      const idx = stats.recentUsers.findIndex((u) => u.email.toLowerCase() === targetEmail);
      if (idx !== -1) {
        const user = stats.recentUsers[idx];
        const changes: string[] = [];
        if (body.role === 'student' || body.role === 'teacher') {
          user.role = body.role;
          changes.push(`role=${body.role}`);
        }
        if (['free', 'plus', 'pro', 'premium'].includes(body.plan)) {
          user.plan = body.plan;
          changes.push(`plan=${body.plan}`);
        }
        if (typeof body.bonusXp === 'number' && body.bonusXp !== 0) {
          user.xp = Math.max(0, (user.xp || 0) + body.bonusXp);
          changes.push(`+${body.bonusXp} XP`);
        }
        if (typeof body.isBlocked === 'boolean') {
          user.isBlocked = body.isBlocked;
          changes.push(body.isBlocked ? 'blocked' : 'unblocked');
        }
        stats.activeStudents = stats.recentUsers.filter((u) => u.role !== 'teacher').length;
        stats.activeTeachers = stats.recentUsers.filter((u) => u.role === 'teacher').length;
        appendAuditLog(stats, 'USER_UPDATE', `${targetEmail} (${changes.join(', ')})`);
        saveTelemetryState(stats);
        actionMessage = `Foydalanuvchi yangilandi: ${targetEmail}`;
      }
    } else if (action === 'delete_user') {
      const targetEmail = String(body?.email || '').trim().toLowerCase();
      const before = stats.recentUsers.length;
      stats.recentUsers = stats.recentUsers.filter((u) => u.email.toLowerCase() !== targetEmail);
      if (stats.recentUsers.length < before) {
        stats.activeStudents = stats.recentUsers.filter((u) => u.role !== 'teacher').length;
        stats.activeTeachers = stats.recentUsers.filter((u) => u.role === 'teacher').length;
        appendAuditLog(stats, 'USER_DELETE', targetEmail);
        saveTelemetryState(stats);
        actionMessage = `Foydalanuvchi ro'yxatdan o'chirildi: ${targetEmail}`;
      }
    } else if (action === 'add_package') {
      const name = String(body?.name || '').trim();
      const category = String(body?.category || 'SAT Math Extreme').trim();
      const questionsCount = Math.max(1, Number(body?.questionsCount) || 44);
      if (name) {
        stats.customPackages.unshift({
          id: `pkg-${Date.now()}`,
          name,
          category,
          questionsCount,
          status: 'Active',
          createdAt: new Date().toISOString().slice(0, 10),
        });
        appendAuditLog(stats, 'PKG_ADD', `${name} (${category}, ${questionsCount} Q)`);
        saveTelemetryState(stats);
        actionMessage = `Yangi paket saqlandi: ${name}`;
      }
    } else if (action === 'toggle_package') {
      const pkgId = String(body?.id || '');
      const pkg = stats.customPackages.find((p) => p.id === pkgId);
      if (pkg) {
        pkg.status = pkg.status === 'Active' ? 'Paused' : 'Active';
        appendAuditLog(stats, 'PKG_TOGGLE', `${pkg.name} -> ${pkg.status}`);
        saveTelemetryState(stats);
        actionMessage = `${pkg.name}: ${pkg.status}`;
      }
    } else if (action === 'delete_package') {
      const pkgId = String(body?.id || '');
      const target = stats.customPackages.find((p) => p.id === pkgId);
      if (target) {
        stats.customPackages = stats.customPackages.filter((p) => p.id !== pkgId);
        appendAuditLog(stats, 'PKG_DELETE', target.name);
        saveTelemetryState(stats);
        actionMessage = `Paket o'chirildi: ${target.name}`;
      }
    } else if (action === 'set_banner') {
      stats.platformBanner = String(body?.banner || '').trim();
      appendAuditLog(stats, 'BANNER_SET', stats.platformBanner || 'Cleared');
      saveTelemetryState(stats);
      actionMessage = stats.platformBanner ? "Platforma e'loni saqlandi!" : "E'lon tozalandi.";
    }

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
      actionMessage,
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
