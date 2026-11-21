// Plans et prix définis dans le code (source de vérité), jamais envoyés par le client.
// Prix en FCFA TTC, entiers. Pour fixer les montants : skill tarifgabon.
import { v } from "convex/values";

export const PLANS = {
  free: { name: "Gratuit", monthly: 0, limits: { members: 1 } },
  pro: { name: "Pro", monthly: 5000, limits: { members: 5 } },
  business: { name: "Business", monthly: 15000, limits: { members: 25 } },
} as const;

export const CYCLES = {
  monthly: { months: 1, discount: 0 },
  quarterly: { months: 3, discount: 0.1 },
  yearly: { months: 12, discount: 0.17 },
} as const;

export type PlanId = keyof typeof PLANS;
export type Cycle = keyof typeof CYCLES;

export const planIdValidator = v.union(v.literal("free"), v.literal("pro"), v.literal("business"));
export const cycleValidator = v.union(v.literal("monthly"), v.literal("quarterly"), v.literal("yearly"));

/** Prix d'un cycle, arrondi au multiple de 500 FCFA inférieur. */
export function priceFor(planId: PlanId, cycle: Cycle): number {
  const { months, discount } = CYCLES[cycle];
  const raw = PLANS[planId].monthly * months * (1 - discount);
  return Math.floor(raw / 500) * 500;
}

const DAY = 24 * 60 * 60 * 1000;
/** Nouvelle fin de période : on prolonge depuis la fin actuelle si elle est future. */
export function extendPeriod(currentEnd: number | undefined, cycle: Cycle, now = Date.now()): number {
  const start = Math.max(now, currentEnd ?? 0);
  return start + CYCLES[cycle].months * 30 * DAY;
}
