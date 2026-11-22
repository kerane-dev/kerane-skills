import { describe, expect, test } from "vitest";
import { CYCLES, extendPeriod } from "./plans";

const DAY = 24 * 60 * 60 * 1000;

describe("extendPeriod", () => {
  test("part de maintenant si l'abonnement est expiré", () => {
    const now = 1_000 * DAY;
    expect(extendPeriod(now - 5 * DAY, "monthly", now)).toBe(now + 30 * DAY);
  });

  test("prolonge depuis la fin actuelle si elle est future", () => {
    const now = 1_000 * DAY;
    expect(extendPeriod(now + 10 * DAY, "monthly", now)).toBe(now + 40 * DAY);
  });

  test("respecte la durée de chaque cycle", () => {
    for (const cycle of Object.keys(CYCLES) as (keyof typeof CYCLES)[]) {
      expect(extendPeriod(undefined, cycle, 0)).toBe(CYCLES[cycle].months * 30 * DAY);
    }
  });
});
