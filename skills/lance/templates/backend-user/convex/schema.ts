// Modèle de comptes : UTILISATEUR SEUL.
// Les utilisateurs sont gérés par Better Auth (composant Convex) : userId = identity.subject.
// Toute table métier porte un accountId (= userId) indexé.
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  admins: defineTable({
    email: v.string(),
    addedBy: v.string(),
    addedAt: v.number(),
  }).index("by_email", ["email"]),

  // ── Tables métier ─────────────────────────────────────────
  // exemple : invoices: defineTable({ accountId: v.string(), ... }).index("by_accountId", ["accountId"]),
});
