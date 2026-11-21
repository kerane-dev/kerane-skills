// Test d'autorisation de référence : à copier pour chaque domaine sensible.
import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");

test("le créateur voit son organisation", async () => {
  const t = convexTest(schema, modules);
  const alice = t.withIdentity({ subject: "alice" });
  const orgId = await alice.mutation(api.orgs.create, { name: "Boutique Alice" });
  const org = await alice.query(api.orgs.get, { orgId });
  expect(org?.role).toBe("owner");
});

test("un utilisateur d'une autre organisation est refusé", async () => {
  const t = convexTest(schema, modules);
  const orgId = await t.withIdentity({ subject: "alice" }).mutation(api.orgs.create, { name: "Boutique Alice" });
  await expect(t.withIdentity({ subject: "bob" }).query(api.orgs.get, { orgId })).rejects.toThrow();
});

test("un visiteur non connecté est refusé", async () => {
  const t = convexTest(schema, modules);
  await expect(t.mutation(api.orgs.create, { name: "Test" })).rejects.toThrow();
});
