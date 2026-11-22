// Journal des actions sensibles. Jamais de mot de passe, de token, de numéro complet ou d'e-mail en clair.
import type { MutationCtx } from "../_generated/server";

export type SecurityEventType =
  | "admin.added"
  | "admin.removed"
  | "access.denied"
  | "payment.success"
  | "payment.webhook_rejected"
  | "account.deleted"
  | "data.exported"
  | (string & {});

export async function logSecurityEvent(
  ctx: MutationCtx,
  event: { type: SecurityEventType; actor?: string; accountId?: string; details?: string },
): Promise<void> {
  await ctx.db.insert("securityEvents", { ...event, details: event.details?.slice(0, 500), at: Date.now() });
}

/** Masque une valeur personnelle pour le journal : "077123456" → "07****56". */
export function mask(value: string): string {
  if (value.length <= 4) return "****";
  return `${value.slice(0, 2)}${"*".repeat(Math.max(4, value.length - 4))}${value.slice(-2)}`;
}
