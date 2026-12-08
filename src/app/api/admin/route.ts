import { NextRequest, NextResponse } from 'next/server';
import {
  getTelemetryStateAsync,
  saveTelemetryStateAsync,
  appendAuditLog,
  isKvConfigured,
} from '@/lib/platform-telemetry';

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

    const stats = await getTelemetryStateAsync();
    let mutated = false;

    // Atomically merge browser-side registered users without overwriting Admin overrides
    if (Array.isArray(body?.syncUsers) && body.syncUsers.length > 0) {
      for (const item of body.syncUsers) {
        const email = String(item?.email || '').trim().toLowerCase();
        if (!email) continue;
        const existingIdx = stats.recentUsers.findIndex((u) => u.email.toLowerCase() === email);
        if (existingIdx === -1) {
          const validPlan = ['free', 'plus', 'pro', 'premium'].includes(item?.plan)
            ? item.plan
            : 'free';
          stats.recentUsers.unshift({
            id: String(item?.id || `u-${Date.now()}`),
            name: String(item?.name || email.split('@')[0]).trim(),
            email,
            role: item?.role === 'teacher' ? 'teacher' : 'student',
            plan: validPlan,
            targetExam: String(item?.targetExam || 'BOTH'),
            xp: typeof item?.xp === 'number' ? Math.max(0, item.xp) : 250,
            streak: typeof item?.streak === 'number' ? Math.max(0, item.streak) : 0,
            testsUsedCount: Number(item?.testsUsedCount) || 0,
            shadowingUsedCount: Number(item?.shadowingUsedCount) || 0,
            aiSpeakingUsed: Number(item?.aiSpeakingUsed) || 0,
            certDownloadsUsed: Number(item?.certDownloadsUsed) || 0,
            dailyChallengesUsed: Number(item?.dailyChallengesUsed) || 0,
            joinedAt: String(item?.joinedDate || item?.joinedAt || new Date().toLocaleDateString('uz-UZ')),
            lastSeen: item?.lastSeen || new Date().toISOString(),
            adminOverrideVersion: 0,
          });
          mutated = true;
        } else {
          const prev = stats.recentUsers[existingIdx];
          if ((prev.adminOverrideVersion || 0) === 0 && typeof item?.xp === 'number') {
            if (item.xp > prev.xp) {
              prev.xp = item.xp;
              mutated = true;
            }
          }
          if (typeof item?.testsUsedCount === 'number' && item.testsUsedCount > (prev.testsUsedCount || 0)) {
            prev.testsUsedCount = item.testsUsedCount;
            mutated = true;
          }
          if (typeof item?.shadowingUsedCount === 'number' && item.shadowingUsedCount > (prev.shadowingUsedCount || 0)) {
            prev.shadowingUsedCount = item.shadowingUsedCount;
            mutated = true;
          }
        }
      }
      if (mutated) {
        stats.activeStudents = stats.recentUsers.filter((u) => u.role !== 'teacher').length;
        stats.activeTeachers = stats.recentUsers.filter((u) => u.role === 'teacher').length;
      }
    }

    const action = String(body?.action || 'verify');
    let actionMessage: string | null = null;

    if (action === 'add_user') {
      const email = String(body?.email || '').trim().toLowerCase();
      const name = String(body?.name || '').trim();
      if (email && name) {
        const exists = stats.recentUsers.some((u) => u.email.toLowerCase() === email);
        if (!exists) {
          const validPlan = ['free', 'plus', 'pro', 'premium'].includes(body?.plan) ? body.plan : 'free';
          stats.recentUsers.unshift({
            id: `adm-u-${Date.now()}`,
            name,
            email,
            role: body?.role === 'teacher' ? 'teacher' : 'student',
            plan: validPlan,
            targetExam: String(body?.targetExam || 'BOTH'),
            xp: Math.max(0, Number(body?.xp) || 250),
            streak: 0,
            testsUsedCount: 0,
            shadowingUsedCount: 0,
            aiSpeakingUsed: 0,
            certDownloadsUsed: 0,
            dailyChallengesUsed: 0,
            joinedAt: new Date().toLocaleDateString('uz-UZ'),
            lastSeen: new Date().toISOString(),
            adminOverrideVersion: Date.now(),
          });
          stats.activeStudents = stats.recentUsers.filter((u) => u.role !== 'teacher').length;
          stats.activeTeachers = stats.recentUsers.filter((u) => u.role === 'teacher').length;
          appendAuditLog(stats, 'USER_ADD', `${name} <${email}> (${validPlan})`);
          mutated = true;
          actionMessage = `Foydalanuvchi qo'shildi: ${name}`;
        } else {
          actionMessage = `Bu email (${email}) allaqachon ro'yxatda bor.`;
        }
      }
    } else if (action === 'update_user') {
      const targetEmail = String(body?.email || '').trim().toLowerCase();
      let idx = stats.recentUsers.findIndex((u) => u.email.toLowerCase() === targetEmail);
      if (idx === -1 && targetEmail) {
        stats.recentUsers.unshift({
          id: `adm-u-${Date.now()}`,
          name: String(body?.name || targetEmail.split('@')[0]).trim(),
          email: targetEmail,
          role: 'student',
          plan: 'free',
          targetExam: 'BOTH',
          xp: 250,
          streak: 0,
          testsUsedCount: 0,
          shadowingUsedCount: 0,
          aiSpeakingUsed: 0,
          certDownloadsUsed: 0,
          dailyChallengesUsed: 0,
          joinedAt: new Date().toLocaleDateString('uz-UZ'),
          lastSeen: new Date().toISOString(),
          adminOverrideVersion: 0,
        });
        idx = 0;
      }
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
        if (typeof body.setXp === 'number' && !isNaN(body.setXp)) {
          user.xp = Math.max(0, Math.round(body.setXp));
          changes.push(`xp=${user.xp}`);
        } else if (typeof body.bonusXp === 'number' && body.bonusXp !== 0) {
          user.xp = Math.max(0, (user.xp || 0) + Math.round(body.bonusXp));
          changes.push(`+${body.bonusXp} XP (${user.xp})`);
        }
        if (typeof body.isBlocked === 'boolean') {
          user.isBlocked = body.isBlocked;
          changes.push(body.isBlocked ? 'blocked' : 'active');
        }
        user.adminOverrideVersion = Date.now();
        stats.activeStudents = stats.recentUsers.filter((u) => u.role !== 'teacher').length;
        stats.activeTeachers = stats.recentUsers.filter((u) => u.role === 'teacher').length;
        appendAuditLog(stats, 'USER_UPDATE', `${targetEmail} (${changes.join(', ')})`);
        mutated = true;
        actionMessage = `Foydalanuvchi yangilandi (${targetEmail}): ${changes.join(', ')}`;
      }
    } else if (action === 'delete_user') {
      const targetEmail = String(body?.email || '').trim().toLowerCase();
      const before = stats.recentUsers.length;
      stats.recentUsers = stats.recentUsers.filter((u) => u.email.toLowerCase() !== targetEmail);
      if (stats.recentUsers.length < before) {
        stats.activeStudents = stats.recentUsers.filter((u) => u.role !== 'teacher').length;
        stats.activeTeachers = stats.recentUsers.filter((u) => u.role === 'teacher').length;
        appendAuditLog(stats, 'USER_DELETE', targetEmail);
        mutated = true;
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
        mutated = true;
        actionMessage = `Yangi paket saqlandi: ${name}`;
      }
    } else if (action === 'toggle_package') {
      const pkgId = String(body?.id || '');
      const pkg = stats.customPackages.find((p) => p.id === pkgId);
      if (pkg) {
        pkg.status = pkg.status === 'Active' ? 'Paused' : 'Active';
        appendAuditLog(stats, 'PKG_TOGGLE', `${pkg.name} -> ${pkg.status}`);
        mutated = true;
        actionMessage = `${pkg.name}: ${pkg.status}`;
      }
    } else if (action === 'delete_package') {
      const pkgId = String(body?.id || '');
      const target = stats.customPackages.find((p) => p.id === pkgId);
      if (target) {
        stats.customPackages = stats.customPackages.filter((p) => p.id !== pkgId);
        appendAuditLog(stats, 'PKG_DELETE', target.name);
        mutated = true;
        actionMessage = `Paket o'chirildi: ${target.name}`;
      }
    } else if (action === 'set_banner') {
      stats.platformBanner = String(body?.banner || '').trim();
      appendAuditLog(stats, 'BANNER_SET', stats.platformBanner || 'Cleared');
      mutated = true;
      actionMessage = stats.platformBanner ? "Sayt e'loni saqlandi!" : "Sayt e'loni o'chirildi.";
    }

    if (mutated) {
      stats.lastUpdated = new Date().toISOString();
      await saveTelemetryStateAsync(stats);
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
      storageMode: isKvConfigured() ? 'kv' : 'disk',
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
