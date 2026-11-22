import { describe, expect, test } from "vitest";
import { formatFCFA, formatDate, normalizeGabonPhone } from "./format";

describe("formatFCFA", () => {
  test("sépare les milliers", () => expect(formatFCFA(25000)).toBe("25 000 FCFA"));
  test("zéro", () => expect(formatFCFA(0)).toBe("0 FCFA"));
});

describe("formatDate", () => {
  test("date en français, heure de Libreville", () => {
    expect(formatDate(Date.UTC(2026, 10, 21, 23, 30))).toBe("22 nov. 2026");
  });
});

describe("normalizeGabonPhone", () => {
  test("accepte les formats courants", () => {
    for (const input of ["077 12 34 56", "+241 077123456", "00241077123456", "77123456"]) {
      expect(normalizeGabonPhone(input)).toMatch(/^\+241\d{8,9}$/);
    }
  });
  test("refuse un numéro trop court", () => expect(normalizeGabonPhone("1234")).toBeNull());
});
