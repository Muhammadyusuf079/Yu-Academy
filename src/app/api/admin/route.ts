import { isSameOrigin } from '@/lib/request-origin';
import { createHash, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getAccountSession, isAccountSignInConfigured, listVerifiedAccounts, mergeVerifiedAccount } from '@/lib/account-server';
import { clerkClient } from '@clerk/nextjs/server';
import {
  TelemetryConflictError, getTelemetryStateAsync,
  saveTelemetryStateAsync,
  appendAuditLog,
  isKvConfigured,
} from '@/lib/platform-telemetry';

export const dynamic = 'force-dynamic';

function codeDigest(code: string): Buffer {
  return createHash('sha256').update(code).digest();
}

export async function POST(request: NextRequest) {
  try {
    const adminCode = process.env.ADMIN_ACCESS_CODE?.trim();
    if (!adminCode) {
      return NextResponse.json(
        { success: false, error: 'Admin kirishi sozlanmagan.' },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body.code !== 'string') {
      return NextResponse.json({ success: false, error: 'Admin kodi talab qilinadi.' }, { status: 400 });
    }
    const submittedCode = body.code.trim();

    if (!submittedCode || !timingSafeEqual(codeDigest(submittedCode), codeDigest(adminCode))) {
      return NextResponse.json(
        { success: false, error: "Admin kodi noto'g'ri! Kirish rad etildi." },
        { status: 401 }
      );
    }

    if (!isSameOrigin(request)) {
      return NextResponse.json({ success: false, error: 'So‘rov rad etildi.' }, { status: 403 });
    }

    if (isAccountSignInConfigured()) {
      const allowedEmails = (process.env.ADMIN_EMAILS || '').split(',').map((email) => email.trim().toLowerCase()).filter(Boolean);
      const session = await getAccountSession();
      if (!session || !allowedEmails.length) {
        return NextResponse.json({ success: false, error: 'Ruxsat berilgan admin akkaunti bilan kiring.' }, { status: 403 });
      }
      const client = await clerkClient();
      const identity = await client.users.getUser(session.userId);
      const email = identity.primaryEmailAddress;
      if (email?.verification?.status !== 'verified' || !allowedEmails.includes(email.emailAddress.toLowerCase())) {
        return NextResponse.json({ success: false, error: 'Bu akkauntda admin ruxsati yo‘q.' }, { status: 403 });
      }
    }

    const action = String(body?.action || 'verify');
    const identities = action === 'verify' ? await listVerifiedAccounts() : [];
    const stats = await getTelemetryStateAsync();
    let mutated = false;
    if (identities.length) {
      const previousUsers = JSON.stringify(stats.recentUsers);
      for (const identity of identities) mergeVerifiedAccount(stats, identity);
      mutated = previousUsers !== JSON.stringify(stats.recentUsers);
      stats.activeStudents = stats.recentUsers.filter((entry) => entry.role === 'student').length;
      stats.activeTeachers = stats.recentUsers.filter((entry) => entry.role === 'teacher').length;
    }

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
            xp: typeof body?.xp === 'number' && Number.isFinite(body.xp) ? Math.max(0, Math.round(body.xp)) : 250,
            streak: 0,
            testsUsedCount: 0,
            shadowingUsedCount: 0,
            aiSpeakingUsed: 0,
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
          changes.push(`${body.bonusXp > 0 ? '+' : ''}${body.bonusXp} XP (${user.xp})`);
        }
        if (typeof body.setStreak === 'number' && !isNaN(body.setStreak)) {
          user.streak = Math.max(0, Math.round(body.setStreak));
          changes.push(`streak=${user.streak}`);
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
      if (stats.recentUsers.some((entry) => entry.email.toLowerCase() === targetEmail && entry.accountId)) {
        return NextResponse.json({ success: false, error: 'Tasdiqlangan akkauntni bu yerdan bloklashingiz mumkin.' }, { status: 400 });
      }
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
    } else if (action === 'bulk_bonus_xp') {
      const amount = Math.round(Number(body?.amount) || 0);
      const targetRole = body?.targetRole === 'student' || body?.targetRole === 'teacher' ? body.targetRole : 'all';
      if (amount !== 0) {
        const ver = Date.now();
        let count = 0;
        stats.recentUsers.forEach((u) => {
          if (targetRole === 'all' || u.role === targetRole) {
            u.xp = Math.max(0, (u.xp || 0) + amount);
            u.adminOverrideVersion = ver;
            count += 1;
          }
        });
        appendAuditLog(stats, 'BULK_XP', `${amount > 0 ? '+' : ''}${amount} XP -> ${count} foydalanuvchi (${targetRole})`);
        mutated = true;
        actionMessage = `${count} ta foydalanuvchiga ${amount > 0 ? '+' : ''}${amount.toLocaleString()} XP berildi!`;
      }
    } else if (action === 'bulk_set_plan') {
      const nextPlan = ['free', 'plus', 'pro', 'premium'].includes(body?.plan) ? body.plan : null;
      const targetRole = body?.targetRole === 'student' || body?.targetRole === 'teacher' ? body.targetRole : 'all';
      if (nextPlan) {
        const ver = Date.now();
        let count = 0;
        stats.recentUsers.forEach((u) => {
          if (targetRole === 'all' || u.role === targetRole) {
            u.plan = nextPlan;
            u.adminOverrideVersion = ver;
            count += 1;
          }
        });
        appendAuditLog(stats, 'BULK_PLAN', `${nextPlan.toUpperCase()} -> ${count} foydalanuvchi (${targetRole})`);
        mutated = true;
        actionMessage = `${count} ta foydalanuvchi tarifi ${nextPlan.toUpperCase()} ga o'zgartirildi!`;
      }
    } else if (action === 'create_promo') {
      const code = String(body?.promoCode || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      const rewardType = body?.rewardType === 'plan' ? 'plan' : 'xp';
      const plan = ['plus', 'pro', 'premium'].includes(body?.plan) ? body.plan : 'pro';
      const bonusXp = Math.max(100, Math.round(Number(body?.bonusXp) || 2500));
      const maxUses = Math.max(1, Math.round(Number(body?.maxUses) || 50));
      if (code.length >= 3) {
        const exists = stats.promoCodes.some((p) => p.code === code);
        if (!exists) {
          stats.promoCodes.unshift({
            id: `promo-${Date.now()}`,
            code,
            rewardType,
            plan: rewardType === 'plan' ? plan : undefined,
            bonusXp: rewardType === 'xp' ? bonusXp : undefined,
            maxUses,
            usedCount: 0,
            usedBy: [],
            active: true,
            createdAt: new Date().toISOString().slice(0, 10),
          });
          appendAuditLog(stats, 'PROMO_ADD', `${code} (${rewardType === 'plan' ? plan.toUpperCase() : `+${bonusXp} XP`}, max ${maxUses})`);
          mutated = true;
          actionMessage = `Promo-kod yaratildi: ${code}`;
        } else {
          actionMessage = `Bu promo-kod (${code}) allaqachon mavjud.`;
        }
      }
    } else if (action === 'toggle_promo') {
      const id = String(body?.id || '');
      const promo = stats.promoCodes.find((p) => p.id === id);
      if (promo) {
        promo.active = !promo.active;
        appendAuditLog(stats, 'PROMO_TOGGLE', `${promo.code} -> ${promo.active ? 'Active' : 'Paused'}`);
        mutated = true;
        actionMessage = `${promo.code}: ${promo.active ? 'Faol' : "To'xtatilgan"}`;
      }
    } else if (action === 'delete_promo') {
      const id = String(body?.id || '');
      const target = stats.promoCodes.find((p) => p.id === id);
      if (target) {
        stats.promoCodes = stats.promoCodes.filter((p) => p.id !== id);
        appendAuditLog(stats, 'PROMO_DEL', target.code);
        mutated = true;
        actionMessage = `Promo-kod o'chirildi: ${target.code}`;
      }
    } else if (action === 'clear_audit') {
      stats.adminAuditLog = [];
      mutated = true;
      actionMessage = 'Audit jurnali tozalandi.';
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
    if (error instanceof TelemetryConflictError) {
      return NextResponse.json({ success: false, error: 'Ma’lumotlar yangilandi. Qayta urinib ko‘ring.' }, { status: 409 });
    }
    console.error('Telemetry request failed:', error);
    return NextResponse.json({ success: false, error: 'Ma’lumotlarni saqlash yoki olishda xatolik yuz berdi.' }, { status: 503 });
  }
}
