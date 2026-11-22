// Garde-fous d'accès. À appeler en PREMIÈRE ligne de chaque fonction publique.
import { ConvexError } from "convex/values";
import type { QueryCtx, MutationCtx } from "../_generated/server";
import type { UserIdentity } from "convex/server";

type Ctx = QueryCtx | MutationCtx;

/** Utilisateur connecté, sinon erreur. */
export async function requireUser(ctx: Ctx): Promise<UserIdentity> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new ConvexError({ code: "UNAUTHENTICATED", message: "Connexion requise" });
  return identity;
}

/** E-mail vérifié uniquement : sans ça, n'importe qui pourrait s'inscrire avec l'e-mail d'un admin. */
function verifiedEmail(identity: UserIdentity): string | null {
  return identity.email && identity.emailVerified === true ? identity.email.toLowerCase() : null;
}

/** Super-admin : e-mail présent dans la variable Convex SUPER_ADMIN_EMAILS (séparés par des virgules). */
export function isSuperAdmin(identity: UserIdentity): boolean {
  const email = verifiedEmail(identity);
  if (!email) return false;
  const list = (process.env.SUPER_ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  return list.includes(email);
}

/** Admin : super-admin, ou e-mail présent dans la table admins. */
export async function isAdmin(ctx: Ctx, identity: UserIdentity): Promise<boolean> {
  if (isSuperAdmin(identity)) return true;
  const email = verifiedEmail(identity);
  if (!email) return false;
  const row = await ctx.db.query("admins").withIndex("by_email", (q) => q.eq("email", email)).unique();
  return row !== null;
}

export async function requireAdmin(ctx: Ctx): Promise<UserIdentity> {
  const identity = await requireUser(ctx);
  if (!(await isAdmin(ctx, identity))) throw new ConvexError({ code: "FORBIDDEN", message: "Accès réservé aux admins" });
  return identity;
}

export async function requireSuperAdmin(ctx: Ctx): Promise<UserIdentity> {
  const identity = await requireUser(ctx);
  if (!isSuperAdmin(identity)) throw new ConvexError({ code: "FORBIDDEN", message: "Accès réservé au super-admin" });
  return identity;
}
