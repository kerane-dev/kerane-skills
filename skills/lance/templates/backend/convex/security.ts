// Journal de sécurité : lecture depuis l'admin, écriture depuis les actions et webhooks, nettoyage.
import { query, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./lib/auth";
import { logSecurityEvent } from "./lib/security-log";

const DAY = 24 * 60 * 60 * 1000;
const RETENTION_DAYS = 90;

/** Derniers événements (admins uniquement). */
export const events = query({
  args: { type: v.optional(v.string()) },
  handler: async (ctx, { type }) => {
    await requireAdmin(ctx);
    const q = type
      ? ctx.db.query("securityEvents").withIndex("by_type_at", (i) => i.eq("type", type))
      : ctx.db.query("securityEvents").withIndex("by_at");
    return q.order("desc").take(100);
  },
});

/** Pour les actions et httpActions (qui n'ont pas accès à ctx.db). */
export const log = internalMutation({
  args: { type: v.string(), actor: v.optional(v.string()), accountId: v.optional(v.string()), details: v.optional(v.string()) },
  handler: (ctx, event) => logSecurityEvent(ctx, event),
});

/** Cron quotidien : purge des vieux événements et des compteurs expirés. */
export const cleanup = internalMutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const oldEvents = await ctx.db.query("securityEvents").withIndex("by_at", (i) => i.lt("at", now - RETENTION_DAYS * DAY)).take(500);
    const oldLimits = await ctx.db.query("rateLimits").withIndex("by_windowStart", (i) => i.lt("windowStart", now - DAY)).take(500);
    await Promise.all([...oldEvents, ...oldLimits].map((d) => ctx.db.delete(d._id)));
    return { events: oldEvents.length, rateLimits: oldLimits.length };
  },
});
