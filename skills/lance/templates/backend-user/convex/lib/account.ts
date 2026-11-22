// Accès au compte (modèle UTILISATEUR SEUL) : le compte est l'utilisateur lui-même.
import { ConvexError } from "convex/values";
import type { QueryCtx, MutationCtx } from "../_generated/server";
import { requireUser } from "./auth";

type Ctx = QueryCtx | MutationCtx;

/** Compte de l'utilisateur connecté. */
export async function currentAccount(ctx: Ctx): Promise<string> {
  const identity = await requireUser(ctx);
  return identity.subject;
}

/** Vérifie que la ressource appartient à l'utilisateur connecté. */
export async function requireAccount(ctx: Ctx, accountId: string): Promise<string> {
  const mine = await currentAccount(ctx);
  if (mine !== accountId) throw new ConvexError({ code: "FORBIDDEN", message: "Accès refusé" });
  return mine;
}
