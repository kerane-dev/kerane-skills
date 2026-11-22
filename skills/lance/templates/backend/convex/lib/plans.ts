// Plans et prix : VIDES au démarrage. Aucun prix inventé.
// Les montants sont décidés avec le skill tarifgabon, validés par Kerane, puis ajoutés ici.
// Montants en FCFA TTC, entiers.
import { ConvexError } from "convex/values";

export type Plan = {
  name: string;
  monthly: number; // prix mensuel de référence en FCFA (0 = gratuit)
  limits: Record<string, number>;
};

export const PLANS: Record<string, Plan> = {
  // Exemple de forme (à remplacer par la grille validée) :
  // pro: { name: "Pro", monthly: <tarifgabon>, limits: { members: 5 } },
};

export const CYCLES = {
  monthly: { months: 1, discount: 0 },
  quarterly: { months: 3, discount: 0 }, // réduction décidée par tarifgabon
  yearly: { months: 12, discount: 0 }, // réduction décidée par tarifgabon
} as const;
export type Cycle = keyof typeof CYCLES;

export function getPlan(planId: string): Plan {
  const plan = PLANS[planId];
  if (!plan) throw new ConvexError(`Plan inconnu : ${planId}`);
  return plan;
}

/** Prix d'un cycle, arrondi au multiple de 500 FCFA inférieur. */
export function priceFor(planId: string, cycle: Cycle): number {
  const { months, discount } = CYCLES[cycle];
  return Math.floor((getPlan(planId).monthly * months * (1 - discount)) / 500) * 500;
}

const DAY = 24 * 60 * 60 * 1000;
/** Nouvelle fin de période : on prolonge depuis la fin actuelle si elle est future. */
export function extendPeriod(currentEnd: number | undefined, cycle: Cycle, now = Date.now()): number {
  return Math.max(now, currentEnd ?? 0) + CYCLES[cycle].months * 30 * DAY;
}
