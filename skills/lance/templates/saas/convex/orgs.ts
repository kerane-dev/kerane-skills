import { mutation, query } from "./_generated/server";
import { v, ConvexError } from "convex/values";
import { requireUser, requireMember } from "./lib/auth";

const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

/** Crée une organisation : l'utilisateur en devient owner, plan gratuit. */
export const create = mutation({
  args: { name: v.string() },
  handler: async (ctx, { name }) => {
    const identity = await requireUser(ctx);
    const clean = name.trim();
    if (clean.length < 2 || clean.length > 60) throw new ConvexError("Nom invalide (2 à 60 caractères)");

    const base = slugify(clean) || "org";
    let slug = base;
    for (let i = 2; await ctx.db.query("organizations").withIndex("by_slug", (q) => q.eq("slug", slug)).unique(); i++) {
      slug = `${base}-${i}`;
    }

    const orgId = await ctx.db.insert("organizations", { name: clean, slug, ownerId: identity.subject, createdAt: Date.now() });
    await ctx.db.insert("memberships", { orgId, userId: identity.subject, role: "owner" });
    await ctx.db.insert("subscriptions", { orgId, planId: "free", status: "active", currentPeriodEnd: Number.MAX_SAFE_INTEGER });
    return orgId;
  },
});

/** Organisations de l'utilisateur connecté. */
export const mine = query({
  args: {},
  handler: async (ctx) => {
    const identity = await requireUser(ctx);
    const memberships = await ctx.db
      .query("memberships")
      .withIndex("by_userId", (q) => q.eq("userId", identity.subject))
      .take(50);
    const orgs = await Promise.all(memberships.map((m) => ctx.db.get(m.orgId)));
    return orgs.flatMap((o, i) => (o ? [{ _id: o._id, name: o.name, slug: o.slug, role: memberships[i]!.role }] : []));
  },
});

/** Détail d'une organisation (membres uniquement). */
export const get = query({
  args: { orgId: v.id("organizations") },
  handler: async (ctx, { orgId }) => {
    const { membership } = await requireMember(ctx, orgId);
    const org = await ctx.db.get(orgId);
    const sub = await ctx.db.query("subscriptions").withIndex("by_orgId", (q) => q.eq("orgId", orgId)).unique();
    return org && { _id: org._id, name: org.name, slug: org.slug, role: membership.role, planId: sub?.planId ?? "free", status: sub?.status };
  },
});
