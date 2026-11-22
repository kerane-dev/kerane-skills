import { convexTest } from "convex-test";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");
const boss = { subject: "boss", email: "boss@keran.ga", emailVerified: true };
const alice = { subject: "alice", email: "alice@keran.ga", emailVerified: true };

beforeEach(() => vi.stubEnv("SUPER_ADMIN_EMAILS", "boss@keran.ga"));
afterEach(() => vi.unstubAllEnvs());

test("le super-admin est reconnu", async () => {
  const t = convexTest(schema, modules);
  expect(await t.withIdentity(boss).query(api.admins.me, {})).toEqual({ isAdmin: true, isSuperAdmin: true });
});

test("un visiteur non connecté n'a aucun droit", async () => {
  const t = convexTest(schema, modules);
  expect(await t.query(api.admins.me, {})).toBeNull();
  await expect(t.query(api.admins.list, {})).rejects.toThrow();
});

test("un e-mail non vérifié n'est jamais super-admin", async () => {
  const t = convexTest(schema, modules);
  const fake = t.withIdentity({ ...boss, subject: "fake", emailVerified: false });
  expect(await fake.query(api.admins.me, {})).toEqual({ isAdmin: false, isSuperAdmin: false });
  await expect(fake.mutation(api.admins.add, { email: "x@y.ga" })).rejects.toThrow();
});

test("le super-admin nomme un admin, qui accède à la liste", async () => {
  const t = convexTest(schema, modules);
  await t.withIdentity(boss).mutation(api.admins.add, { email: "Alice@Keran.ga" });
  const list = await t.withIdentity(alice).query(api.admins.list, {});
  expect(list.map((a) => a.email)).toEqual(["alice@keran.ga"]);
});

test("un admin simple ne peut pas nommer d'autres admins", async () => {
  const t = convexTest(schema, modules);
  await t.withIdentity(boss).mutation(api.admins.add, { email: "alice@keran.ga" });
  await expect(t.withIdentity(alice).mutation(api.admins.add, { email: "bob@keran.ga" })).rejects.toThrow();
});

test("e-mail invalide refusé", async () => {
  const t = convexTest(schema, modules);
  await expect(t.withIdentity(boss).mutation(api.admins.add, { email: "pas-un-mail" })).rejects.toThrow();
});

test("ajout en double sans doublon", async () => {
  const t = convexTest(schema, modules);
  const a = await t.withIdentity(boss).mutation(api.admins.add, { email: "alice@keran.ga" });
  const b = await t.withIdentity(boss).mutation(api.admins.add, { email: "alice@keran.ga" });
  expect(a).toBe(b);
});
