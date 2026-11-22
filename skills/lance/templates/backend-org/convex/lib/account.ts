// Accès au compte (modèle ORGANISATIONS) : le compte est une organisation.
// accountId = id de l'organisation (string) dans les tables métier.
import { ConvexError } from "convex/values";
import type { QueryCtx, MutationCtx } from "../_generated/server";
import type { Doc } from "../_generated/dataModel";
import { requireUser } from "./auth";

type Ctx = QueryCtx | MutationCtx;
export type Role = Doc<"memberships">["role"];

/** Vérifie que l'utilisateur est membre de l'organisation (avec un des rôles si précisés). */
export async function requireAccount(ctx: Ctx, accountId: string, roles?: Role[]) {
  const identity = await requireUser(ctx);
  const orgId = ctx.db.normalizeId("organizations", accountId);
  if (!orgId) throw new ConvexError({ code: "FORBIDDEN", message: "Accès refusé" });
  const membership = await ctx.db
    .query("memberships")
    .withIndex("by_orgId_userId", (q) => q.eq("orgId", orgId).eq("userId", identity.subject))
    .unique();
  if (!membership || (roles && !roles.includes(membership.role))) {
    throw new ConvexError({ code: "FORBIDDEN", message: "Accès refusé" });
  }
  return { identity, orgId, membership };
}
