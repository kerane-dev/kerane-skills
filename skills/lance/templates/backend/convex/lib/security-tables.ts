// Tables de sécurité, branchées dans convex/schema.ts par `...securityTables`.
import { defineTable } from "convex/server";
import { v } from "convex/values";

export const securityTables = {
  // Limitation des requêtes (fenêtre fixe) : une ligne par limite et par clé
  rateLimits: defineTable({
    key: v.string(), // "<limite>:<clé>"
    windowStart: v.number(),
    count: v.number(),
  }).index("by_key", ["key"]).index("by_windowStart", ["windowStart"]),

  // Journal de sécurité : actions sensibles, sans donnée personnelle en clair
  securityEvents: defineTable({
    type: v.string(), // ex. admin.added, payment.webhook_rejected
    actor: v.optional(v.string()), // identity.subject, jamais un e-mail ou un mot de passe
    accountId: v.optional(v.string()),
    details: v.optional(v.string()),
    at: v.number(),
  }).index("by_at", ["at"]).index("by_type_at", ["type", "at"]),
};
