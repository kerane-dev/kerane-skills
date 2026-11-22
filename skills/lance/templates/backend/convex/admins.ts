// Gestion des admins (utilisée par le dépôt admin).
// Le super-admin est défini par SUPER_ADMIN_EMAILS ; il nomme les autres admins ici.
import { mutation, query } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, requireAdmin, requireSuperAdmin, isAdmin, isSuperAdmin } from "./lib/auth";
import { rateLimit } from "./lib/rate-limit";
import { logSecurityEvent } from "./lib/security-log";

/** Droits de l'utilisateur connecté (null si non connecté). */
export const me = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    return { isAdmin: await isAdmin(ctx, identity), isSuperAdmin: isSuperAdmin(identity) };
  },
});

export const list = query({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    const rows = await ctx.db.query("admins").take(100);
    return rows.map(({ _id, email, addedAt }) => ({ _id, email, addedAt }));
  },
});

export const add = mutation({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    const identity = await requireSuperAdmin(ctx);
    await rateLimit(ctx, "adminWrite", identity.subject);
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) throw new ConvexError("E-mail invalide");
    const existing = await ctx.db.query("admins").withIndex("by_email", (q) => q.eq("email", clean)).unique();
    if (existing) return existing._id;
    const id = await ctx.db.insert("admins", { email: clean, addedBy: identity.subject, addedAt: Date.now() });
    await logSecurityEvent(ctx, { type: "admin.added", actor: identity.subject, details: id });
    return id;
  },
});

export const remove = mutation({
  args: { adminId: v.id("admins") },
  handler: async (ctx, { adminId }) => {
    const identity = await requireSuperAdmin(ctx);
    await rateLimit(ctx, "adminWrite", identity.subject);
    await ctx.db.delete(adminId);
    await logSecurityEvent(ctx, { type: "admin.removed", actor: identity.subject, details: adminId });
  },
});

/** Vérifie la session (utile pour tester la connexion depuis le frontend). */
export const whoami = query({
  args: {},
  handler: async (ctx) => {
    const identity = await requireUser(ctx);
    return { email: identity.email ?? null };
  },
});
