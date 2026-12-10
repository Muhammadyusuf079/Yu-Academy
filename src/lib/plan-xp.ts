export const PLAN_XP_COST = {
  plus: 15_000,
  pro: 35_000,
  premium: 45_000,
} as const;

export type XpPlan = keyof typeof PLAN_XP_COST;

export function isXpPlan(value: unknown): value is XpPlan {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(PLAN_XP_COST, value);
}

const PLAN_LEVEL = { free: 0, plus: 1, pro: 2, premium: 3 };

export function getPlanXpClaim(currentPlan: keyof typeof PLAN_LEVEL, xp: number, nextPlan: XpPlan) {
  const cost = PLAN_XP_COST[nextPlan];
  if (PLAN_LEVEL[currentPlan] >= PLAN_LEVEL[nextPlan]) return { status: 'already-covered' } as const;
  if (!Number.isFinite(xp) || xp < cost) return { status: 'insufficient-xp', cost, xp: Number.isFinite(xp) ? xp : 0 } as const;
  return { status: 'approved', cost, balance: xp - cost } as const;
}
