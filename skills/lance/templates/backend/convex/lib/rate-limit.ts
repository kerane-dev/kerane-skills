// Limitation des requêtes, transactionnelle (fenêtre fixe), dans une table Convex.
// À appeler en tête des mutations sensibles : paiement, envoi de SMS/e-mail, invitation, écriture admin…
// Pour un très gros trafic : passer au composant officiel @convex-dev/rate-limiter.
import { ConvexError } from "convex/values";
import type { MutationCtx } from "../_generated/server";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

export const LIMITS = {
  sensitive: { max: 30, windowMs: MINUTE }, // écriture sensible générique
  payment: { max: 5, windowMs: 10 * MINUTE }, // demandes de paiement par compte
  message: { max: 5, windowMs: HOUR }, // SMS, WhatsApp, e-mails envoyés par compte
  invite: { max: 20, windowMs: HOUR }, // invitations
  adminWrite: { max: 30, windowMs: MINUTE }, // écritures depuis l'admin
} as const;
export type LimitName = keyof typeof LIMITS;

/** Consomme une unité. Lève RATE_LIMITED si la limite est atteinte. */
export async function rateLimit(ctx: MutationCtx, name: LimitName, key: string): Promise<void> {
  const { max, windowMs } = LIMITS[name];
  const now = Date.now();
  const windowStart = now - (now % windowMs);
  const id = `${name}:${key}`;
  const row = await ctx.db.query("rateLimits").withIndex("by_key", (q) => q.eq("key", id)).unique();

  if (!row) { await ctx.db.insert("rateLimits", { key: id, windowStart, count: 1 }); return; }
  if (row.windowStart !== windowStart) { await ctx.db.patch(row._id, { windowStart, count: 1 }); return; }
  if (row.count >= max) {
    throw new ConvexError({
      code: "RATE_LIMITED",
      message: "Trop de tentatives. Réessayez dans quelques minutes.",
      retryAfter: windowStart + windowMs - now,
    });
  }
  await ctx.db.patch(row._id, { count: row.count + 1 });
}
