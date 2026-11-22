// Tables Mobile Money. Branchées dans convex/schema.ts par `...momoTables` (fait par momo add).
import { defineTable } from "convex/server";
import { v } from "convex/values";

export const operatorValidator = v.union(v.literal("airtel"), v.literal("moov"));
export const cycleValidator = v.union(v.literal("monthly"), v.literal("quarterly"), v.literal("yearly"));

export const momoTables = {
  subscriptions: defineTable({
    accountId: v.string(),
    planId: v.string(),
    status: v.union(v.literal("active"), v.literal("grace"), v.literal("expired")),
    currentPeriodEnd: v.number(),
  })
    .index("by_accountId", ["accountId"])
    .index("by_status_currentPeriodEnd", ["status", "currentPeriodEnd"]),

  payments: defineTable({
    accountId: v.string(),
    planId: v.string(),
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
    .index("by_accountId_createdAt", ["accountId", "createdAt"])
    .index("by_status_createdAt", ["status", "createdAt"]),

  paymentEvents: defineTable({
    provider: v.string(),
    payload: v.string(), // JSON brut du webhook, sans secret
    paymentId: v.optional(v.id("payments")),
    receivedAt: v.number(),
  }).index("by_paymentId", ["paymentId"]),
};
