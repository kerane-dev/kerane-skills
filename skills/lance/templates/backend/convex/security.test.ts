import { convexTest } from "convex-test";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api, internal } from "./_generated/api";
import schema from "./schema";
import { rateLimit, LIMITS } from "./lib/rate-limit";
import { mask } from "./lib/security-log";

const modules = import.meta.glob("./**/*.ts");
const boss = { subject: "boss", email: "boss@app.ga", emailVerified: true };

beforeEach(() => vi.stubEnv("SUPER_ADMIN_EMAILS", "boss@app.ga"));
afterEach(() => { vi.unstubAllEnvs(); vi.useRealTimers(); });

test("rateLimit bloque au-delà de la limite", async () => {
  const t = convexTest(schema, modules);
  for (let i = 0; i < LIMITS.payment.max; i++) await t.run((ctx) => rateLimit(ctx, "payment", "alice"));
  await expect(t.run((ctx) => rateLimit(ctx, "payment", "alice"))).rejects.toThrow();
});

test("rateLimit compte chaque clé séparément", async () => {
  const t = convexTest(schema, modules);
  for (let i = 0; i < LIMITS.payment.max; i++) await t.run((ctx) => rateLimit(ctx, "payment", "alice"));
  await expect(t.run((ctx) => rateLimit(ctx, "payment", "bob"))).resolves.toBeUndefined();
});

test("rateLimit repart à zéro à la fenêtre suivante", async () => {
  vi.useFakeTimers();
  const t = convexTest(schema, modules);
  for (let i = 0; i < LIMITS.payment.max; i++) await t.run((ctx) => rateLimit(ctx, "payment", "alice"));
  vi.advanceTimersByTime(LIMITS.payment.windowMs);
  await expect(t.run((ctx) => rateLimit(ctx, "payment", "alice"))).resolves.toBeUndefined();
});

test("le journal n'est lisible que par un admin", async () => {
  const t = convexTest(schema, modules);
  await expect(t.query(api.security.events, {})).rejects.toThrow();
  await expect(t.withIdentity({ subject: "alice", email: "alice@app.ga", emailVerified: true }).query(api.security.events, {})).rejects.toThrow();
  await t.mutation(internal.security.log, { type: "test.event" });
  expect((await t.withIdentity(boss).query(api.security.events, {})).map((e) => e.type)).toEqual(["test.event"]);
});

test("nommer un admin est journalisé", async () => {
  const t = convexTest(schema, modules);
  await t.withIdentity(boss).mutation(api.admins.add, { email: "alice@app.ga" });
  expect((await t.withIdentity(boss).query(api.security.events, { type: "admin.added" })).length).toBe(1);
});

test("cleanup supprime les vieux événements", async () => {
  vi.useFakeTimers();
  const t = convexTest(schema, modules);
  await t.mutation(internal.security.log, { type: "old" });
  vi.advanceTimersByTime(91 * 24 * 60 * 60 * 1000);
  expect((await t.mutation(internal.security.cleanup, {})).events).toBe(1);
});

test("mask cache les données personnelles", () => {
  expect(mask("077123456")).toBe("07*****56");
  expect(mask("abc")).toBe("****");
});
