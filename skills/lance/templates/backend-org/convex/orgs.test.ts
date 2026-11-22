import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");

test("le créateur devient owner", async () => {
  const t = convexTest(schema, modules);
  const alice = t.withIdentity({ subject: "alice" });
  const orgId = await alice.mutation(api.orgs.create, { name: "Boutique Alice" });
  expect((await alice.query(api.orgs.get, { orgId }))?.role).toBe("owner");
});

test("un utilisateur d'une autre organisation est refusé", async () => {
  const t = convexTest(schema, modules);
  const orgId = await t.withIdentity({ subject: "alice" }).mutation(api.orgs.create, { name: "Boutique Alice" });
  await expect(t.withIdentity({ subject: "bob" }).query(api.orgs.get, { orgId })).rejects.toThrow();
});

test("un visiteur non connecté est refusé", async () => {
  const t = convexTest(schema, modules);
  await expect(t.mutation(api.orgs.create, { name: "Test" })).rejects.toThrow();
  await expect(t.query(api.orgs.mine, {})).rejects.toThrow();
});

test("nom invalide refusé", async () => {
  const t = convexTest(schema, modules);
  await expect(t.withIdentity({ subject: "alice" }).mutation(api.orgs.create, { name: " " })).rejects.toThrow();
});

test("deux organisations du même nom ont des slugs différents", async () => {
  const t = convexTest(schema, modules);
  const alice = t.withIdentity({ subject: "alice" });
  await alice.mutation(api.orgs.create, { name: "Boutique" });
  await alice.mutation(api.orgs.create, { name: "Boutique" });
  const slugs = (await alice.query(api.orgs.mine, {})).map((o) => o.slug).sort();
  expect(slugs).toEqual(["boutique", "boutique-2"]);
});
