// Modèle de comptes : ORGANISATIONS (équipes avec membres et rôles).
// Les utilisateurs sont gérés par Better Auth (composant Convex) : userId = identity.subject.
// Toute table métier porte un accountId (= id de l'organisation) indexé.
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { securityTables } from "./lib/security-tables";

export const roleValidator = v.union(v.literal("owner"), v.literal("admin"), v.literal("member"));

export default defineSchema({
  ...securityTables,

  admins: defineTable({
    email: v.string(),
    addedBy: v.string(),
    addedAt: v.number(),
  }).index("by_email", ["email"]),

  organizations: defineTable({
    name: v.string(),
    slug: v.string(),
    ownerId: v.string(),
    createdAt: v.number(),
  }).index("by_slug", ["slug"]),

  memberships: defineTable({
    orgId: v.id("organizations"),
    userId: v.string(),
    role: roleValidator,
  })
    .index("by_orgId_userId", ["orgId", "userId"])
    .index("by_userId", ["userId"]),

  // ── Tables métier ─────────────────────────────────────────
  // exemple : invoices: defineTable({ accountId: v.string(), ... }).index("by_accountId", ["accountId"]),
});
