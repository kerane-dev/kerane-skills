// Paiements Mobile Money : création, initiation, confirmation idempotente, filets de sécurité.
import { mutation, query, internalMutation, internalAction, internalQuery } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { internal } from "./_generated/api";
import { v, ConvexError } from "convex/values";
import { requireMember } from "./lib/auth";
import { PLANS, priceFor, extendPeriod, planIdValidator, cycleValidator } from "./lib/plans";
import { operatorValidator } from "./schema";
import { getProvider } from "./payments/provider";

const PENDING_TIMEOUT_MS = 10 * 60 * 1000; // TODO : délai réel de l'agrégateur

function normalizePhone(input: string): string {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("00241")) d = d.slice(5);
  else if (d.startsWith("241")) d = d.slice(3);
  if (!/^0?\d{8}$/.test(d)) throw new ConvexError("Numéro gabonais invalide");
  return `+241${d}`;
}

/** Le client demande un paiement. Le montant est calculé ICI, jamais reçu du client. */
export const create = mutation({
  args: { orgId: v.id("organizations"), planId: planIdValidator, cycle: cycleValidator, phone: v.string(), operator: operatorValidator },
  handler: async (ctx, { orgId, planId, cycle, phone, operator }) => {
    await requireMember(ctx, orgId, ["owner", "admin"]);
    const amount = priceFor(planId, cycle);
    if (amount <= 0) throw new ConvexError("Ce plan ne se paie pas");

    const reference = `PAY-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`.toUpperCase();
    const paymentId = await ctx.db.insert("payments", {
      orgId, planId, cycle, amount, operator, reference,
      phone: normalizePhone(phone),
      status: "pending",
      createdAt: Date.now(),
    });
    await ctx.scheduler.runAfter(0, internal.payments.initiate, { paymentId });
    return paymentId;
  },
});

/** Statut en temps réel pour l'écran « Validez sur votre téléphone ». */
export const status = query({
  args: { paymentId: v.id("payments") },
  handler: async (ctx, { paymentId }) => {
    const p = await ctx.db.get(paymentId);
    if (!p) return null;
    await requireMember(ctx, p.orgId);
    return { status: p.status, amount: p.amount, operator: p.operator, error: p.error, createdAt: p.createdAt };
  },
});

/** Historique de l'organisation. */
export const history = query({
  args: { orgId: v.id("organizations") },
  handler: async (ctx, { orgId }) => {
    await requireMember(ctx, orgId);
    const rows = await ctx.db.query("payments").withIndex("by_orgId_createdAt", (q) => q.eq("orgId", orgId)).order("desc").take(50);
    return rows.map(({ _id, amount, planId, cycle, status, operator, createdAt, paidAt }) => ({ _id, amount, planId, cycle, status, operator, createdAt, paidAt }));
  },
});

// ── Interne ──────────────────────────────────────────────────────

export const get = internalQuery({
  args: { paymentId: v.id("payments") },
  handler: (ctx, { paymentId }) => ctx.db.get(paymentId),
});

export const initiate = internalAction({
  args: { paymentId: v.id("payments") },
  handler: async (ctx, { paymentId }) => {
    const p = await ctx.runQuery(internal.payments.get, { paymentId });
    if (!p || p.status !== "pending") return;
    try {
      const { providerRef } = await getProvider().initiate({
        reference: p.reference, amount: p.amount, phone: p.phone, operator: p.operator,
        description: `Abonnement ${PLANS[p.planId].name}`,
      });
      await ctx.runMutation(internal.payments.setProviderRef, { paymentId, providerRef });
    } catch (e) {
      await ctx.runMutation(internal.payments.settle, { paymentId, status: "failed", error: "Le paiement n'a pas pu être lancé. Réessayez." });
      console.error("momo initiate", p.reference, e instanceof Error ? e.message : e);
    }
  },
});

export const setProviderRef = internalMutation({
  args: { paymentId: v.id("payments"), providerRef: v.string() },
  handler: (ctx, { paymentId, providerRef }) => ctx.db.patch(paymentId, { providerRef }),
});

type Outcome = "success" | "failed" | "expired";

/** Seul point de passage pour clôturer un paiement. IDEMPOTENT : rejouable sans effet. */
async function settlePayment(ctx: MutationCtx, paymentId: Id<"payments">, status: Outcome, error?: string) {
  const p = await ctx.db.get(paymentId);
  if (!p || p.status !== "pending") return; // déjà traité : on ignore
  const now = Date.now();
  await ctx.db.patch(paymentId, { status, error, ...(status === "success" ? { paidAt: now } : {}) });
  if (status !== "success") return;

  const sub = await ctx.db.query("subscriptions").withIndex("by_orgId", (q) => q.eq("orgId", p.orgId)).unique();
  const samePlan = sub?.planId === p.planId && sub.status !== "expired";
  const currentPeriodEnd = extendPeriod(samePlan ? sub.currentPeriodEnd : undefined, p.cycle, now);
  if (sub) await ctx.db.patch(sub._id, { planId: p.planId, status: "active", currentPeriodEnd });
  else await ctx.db.insert("subscriptions", { orgId: p.orgId, planId: p.planId, status: "active", currentPeriodEnd });
}

export const settle = internalMutation({
  args: {
    paymentId: v.id("payments"),
    status: v.union(v.literal("success"), v.literal("failed"), v.literal("expired")),
    error: v.optional(v.string()),
  },
  handler: (ctx, { paymentId, status, error }) => settlePayment(ctx, paymentId, status, error),
});

/** Appelé par le webhook (http.ts). */
export const fromWebhook = internalMutation({
  args: { provider: v.string(), reference: v.optional(v.string()), providerRef: v.optional(v.string()), status: v.union(v.literal("success"), v.literal("failed")), raw: v.string() },
  handler: async (ctx, { provider, reference, providerRef, status, raw }) => {
    const p = reference
      ? await ctx.db.query("payments").withIndex("by_reference", (q) => q.eq("reference", reference)).unique()
      : providerRef
        ? await ctx.db.query("payments").withIndex("by_providerRef", (q) => q.eq("providerRef", providerRef)).unique()
        : null;
    await ctx.db.insert("paymentEvents", { provider, payload: raw.slice(0, 10_000), paymentId: p?._id, receivedAt: Date.now() });
    if (p) await settlePayment(ctx, p._id, status, status === "failed" ? "Paiement refusé ou annulé." : undefined);
  },
});

/** Cron : relance la vérification des paiements bloqués, expire les trop vieux. */
export const sweepPending = internalAction({
  args: {},
  handler: async (ctx) => {
    const pending = await ctx.runQuery(internal.payments.listPending, {});
    const provider = getProvider();
    for (const p of pending) {
      if (Date.now() - p.createdAt > PENDING_TIMEOUT_MS) {
        await ctx.runMutation(internal.payments.settle, { paymentId: p._id, status: "expired", error: "Délai dépassé. Réessayez." });
      } else if (p.providerRef) {
        const s = await provider.checkStatus(p.providerRef).catch(() => "pending" as const);
        if (s !== "pending") await ctx.runMutation(internal.payments.settle, { paymentId: p._id, status: s });
      }
    }
  },
});

export const listPending = internalQuery({
  args: {},
  handler: (ctx) =>
    ctx.db.query("payments").withIndex("by_status_createdAt", (q) => q.eq("status", "pending").lt("createdAt", Date.now() - 2 * 60 * 1000)).take(100),
});
