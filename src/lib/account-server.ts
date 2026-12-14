import { auth, clerkClient } from '@clerk/nextjs/server';
import type { User } from '@clerk/nextjs/server';
import type { PlatformTelemetryState, TelemetryUser } from './platform-telemetry';

export function isAccountSignInConfigured() {
  return process.env.CLERK_AUTH_PAUSED !== 'true' &&
    Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);
}

export async function getAccountSession() {
  if (!isAccountSignInConfigured()) return null;
  const session = await auth();
  return session.userId && session.sessionId
    ? { userId: session.userId, sessionId: session.sessionId }
    : null;
}

export function mergeVerifiedAccount(state: PlatformTelemetryState, identity: User): TelemetryUser | null {
  const primary = identity.primaryEmailAddress;
  if (!primary || primary.verification?.status !== 'verified') return null;

  const email = primary.emailAddress.trim().toLowerCase();
  const name = identity.fullName || email.split('@')[0];
  const existing = state.recentUsers.find((user) => user.accountId === identity.id)
    ?? state.recentUsers.find((user) => !user.accountId && user.email.toLowerCase() === email);
  const lastActiveAt = Math.max(identity.lastActiveAt ?? 0, identity.lastSignInAt ?? 0);
  const lastSeen = lastActiveAt ? new Date(lastActiveAt).toISOString() : undefined;

  if (existing) {
    if (!existing.accountId) {
      existing.name = name;
      if (!existing.adminOverrideVersion) {
        existing.role = 'student';
        existing.plan = 'free';
      }
    }
    existing.accountId = identity.id;
    existing.email = email;
    if (lastSeen && (!existing.lastSeen || lastSeen > existing.lastSeen)) existing.lastSeen = lastSeen;
    return existing;
  }

  const user: TelemetryUser = {
    id: identity.id,
    accountId: identity.id,
    name,
    email,
    role: 'student',
    plan: 'free',
    xp: 250,
    joinedAt: new Date(identity.createdAt).toISOString(),
    lastSeen,
  };
  state.recentUsers.unshift(user);
  return user;
}

export async function listVerifiedAccounts() {
  if (!isAccountSignInConfigured()) return [];
  const client = await clerkClient();
  const accounts = new Map<string, User>();
  const limit = 100;
  for (let offset = 0; ; offset += limit) {
    const { data, totalCount } = await client.users.getUserList({ limit, offset, orderBy: '+created_at' });
    for (const account of data) accounts.set(account.id, account);
    if (!data.length || offset + data.length >= totalCount) break;
  }
  return Array.from(accounts.values());
}
