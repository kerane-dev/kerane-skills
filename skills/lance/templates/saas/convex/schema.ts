// Socle de tout SaaS Kerane. Les utilisateurs sont gérés par Better Auth
// (composant Convex) : ici, userId = identity.subject.
// Ajoute tes tables métier en bas, TOUJOURS avec un orgId indexé.
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { planIdValidator, cycleValidator } from "./lib/plans";

export const roleValidator = v.union(v.literal("owner"), v.literal("admin"), v.literal("member"));
export const operatorValidator = v.union(v.literal("airtel"), v.literal("moov"));

export default defineSchema({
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

  subscriptions: defineTable({
    orgId: v.id("organizations"),
    planId: planIdValidator,
    status: v.union(v.literal("active"), v.literal("grace"), v.literal("expired")),
    currentPeriodEnd: v.number(),
  })
    .index("by_orgId", ["orgId"])
    .index("by_status_currentPeriodEnd", ["status", "currentPeriodEnd"]),

  payments: defineTable({
    orgId: v.id("organizations"),
    planId: planIdValidator,
    cycle: cycleValidator,
    amount: v.number(), // entier FCFA
    phone: v.string(), // +241XXXXXXXX
    operator: operatorValidator,
    reference: v.string(),
    providerRef: v.optional(v.string()),
    status: v.union(v.literal("pending"), v.literal("success"), v.literal("failed"), v.literal("expired")),
    error: v.optional(v.string()),
    createdAt: v.number(),
    paidAt: v.optional(v.number()),
  })
    .index("by_reference", ["reference"])
    .index("by_providerRef", ["providerRef"])
    .index("by_orgId_createdAt", ["orgId", "createdAt"])
    .index("by_status_createdAt", ["status", "createdAt"]),

  paymentEvents: defineTable({
    provider: v.string(),
    payload: v.string(), // JSON brut du webhook, sans secret
    paymentId: v.optional(v.id("payments")),
    receivedAt: v.number(),
  }).index("by_paymentId", ["paymentId"]),

  // ── Tables métier ─────────────────────────────────────────
});
