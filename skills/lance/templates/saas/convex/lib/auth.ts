// Garde-fous d'accès. À appeler en PREMIÈRE ligne de chaque fonction publique.
import { ConvexError } from "convex/values";
import type { QueryCtx, MutationCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";

type Ctx = QueryCtx | MutationCtx;
export type Role = Doc<"memberships">["role"];

/** Utilisateur connecté, sinon erreur. */
export async function requireUser(ctx: Ctx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new ConvexError({ code: "UNAUTHENTICATED", message: "Connexion requise" });
  return identity;
}

/** Membre de l'organisation (avec un des rôles demandés si précisés), sinon erreur. */
export async function requireMember(ctx: Ctx, orgId: Id<"organizations">, roles?: Role[]) {
  const identity = await requireUser(ctx);
  const membership = await ctx.db
    .query("memberships")
    .withIndex("by_orgId_userId", (q) => q.eq("orgId", orgId).eq("userId", identity.subject))
    .unique();
  if (!membership || (roles && !roles.includes(membership.role))) {
    throw new ConvexError({ code: "FORBIDDEN", message: "Accès refusé" });
  }
  return { identity, membership };
}
