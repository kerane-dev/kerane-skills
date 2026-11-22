// Tests du paiement. Écrits pour le modèle UTILISATEUR SEUL (accountId = subject).
// Modèle ORGANISATIONS : créer l'organisation avec api.orgs.create et utiliser son id comme accountId.
import { convexTest } from "convex-test";
import { beforeAll, expect, test } from "vitest";
import { api, internal } from "./_generated/api";
import schema from "./schema";
import { PLANS } from "./lib/plans";

const modules = import.meta.glob("./**/*.ts");

beforeAll(() => {
  PLANS.test ??= { name: "Test", monthly: 5000, limits: {} }; // plan factice pour les tests
});

async function setup() {
  const t = convexTest(schema, modules);
  const alice = t.withIdentity({ subject: "alice" });
  const paymentId = await alice.mutation(api.payments.create, { accountId: "alice", planId: "test", cycle: "monthly", phone: "077 12 34 56", operator: "airtel" });
  return { t, alice, paymentId };
}
const subOf = (t: Awaited<ReturnType<typeof setup>>["t"]) =>
  t.run((ctx) => ctx.db.query("subscriptions").withIndex("by_accountId", (q) => q.eq("accountId", "alice")).unique());

test("le montant vient du serveur", async () => {
  const { t, paymentId } = await setup();
  expect((await t.run((ctx) => ctx.db.get(paymentId)))?.amount).toBe(5000);
});

test("un visiteur non connecté ne peut pas payer", async () => {
  const t = convexTest(schema, modules);
  await expect(t.mutation(api.payments.create, { accountId: "alice", planId: "test", cycle: "monthly", phone: "077123456", operator: "airtel" })).rejects.toThrow();
});

test("on ne paie pas pour le compte d'un autre", async () => {
  const t = convexTest(schema, modules);
  await expect(t.withIdentity({ subject: "bob" }).mutation(api.payments.create, { accountId: "alice", planId: "test", cycle: "monthly", phone: "077123456", operator: "airtel" })).rejects.toThrow();
});

test("plan inconnu et numéro invalide refusés", async () => {
  const t = convexTest(schema, modules);
  const alice = t.withIdentity({ subject: "alice" });
  await expect(alice.mutation(api.payments.create, { accountId: "alice", planId: "nope", cycle: "monthly", phone: "077123456", operator: "airtel" })).rejects.toThrow();
  await expect(alice.mutation(api.payments.create, { accountId: "alice", planId: "test", cycle: "monthly", phone: "12", operator: "airtel" })).rejects.toThrow();
});

test("un paiement réussi active l'abonnement", async () => {
  const { t, paymentId } = await setup();
  await t.mutation(internal.payments.settle, { paymentId, status: "success" });
  expect((await subOf(t))?.status).toBe("active");
});

test("un callback en double ne prolonge pas deux fois", async () => {
  const { t, paymentId } = await setup();
  await t.mutation(internal.payments.settle, { paymentId, status: "success" });
  const first = await subOf(t);
  await t.mutation(internal.payments.settle, { paymentId, status: "success" });
  expect((await subOf(t))?.currentPeriodEnd).toBe(first?.currentPeriodEnd);
});

test("un paiement échoué n'active rien", async () => {
  const { t, paymentId } = await setup();
  await t.mutation(internal.payments.settle, { paymentId, status: "failed" });
  expect(await subOf(t)).toBeNull();
});

test("un autre utilisateur ne voit pas le paiement", async () => {
  const { t, paymentId } = await setup();
  await expect(t.withIdentity({ subject: "bob" }).query(api.payments.status, { paymentId })).rejects.toThrow();
});
