import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import { api, internal } from "./_generated/api";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");

async function setup() {
  const t = convexTest(schema, modules);
  const alice = t.withIdentity({ subject: "alice" });
  const orgId = await alice.mutation(api.orgs.create, { name: "Boutique Alice" });
  const paymentId = await alice.mutation(api.payments.create, { orgId, planId: "pro", cycle: "monthly", phone: "077 12 34 56", operator: "airtel" });
  return { t, alice, orgId, paymentId };
}

test("le montant vient du serveur", async () => {
  const { t, paymentId } = await setup();
  const p = await t.run((ctx) => ctx.db.get(paymentId));
  expect(p?.amount).toBe(5000);
});

test("un callback en double ne prolonge pas deux fois", async () => {
  const { t, alice, orgId, paymentId } = await setup();
  await t.mutation(internal.payments.settle, { paymentId, status: "success" });
  const first = await t.run((ctx) => ctx.db.query("subscriptions").withIndex("by_orgId", (q) => q.eq("orgId", orgId)).unique());
  await t.mutation(internal.payments.settle, { paymentId, status: "success" });
  const second = await t.run((ctx) => ctx.db.query("subscriptions").withIndex("by_orgId", (q) => q.eq("orgId", orgId)).unique());
  expect(second?.currentPeriodEnd).toBe(first?.currentPeriodEnd);
  expect((await alice.query(api.orgs.get, { orgId }))?.planId).toBe("pro");
});

test("un autre utilisateur ne voit pas le paiement", async () => {
  const { t, paymentId } = await setup();
  await expect(t.withIdentity({ subject: "bob" }).query(api.payments.status, { paymentId })).rejects.toThrow();
});
