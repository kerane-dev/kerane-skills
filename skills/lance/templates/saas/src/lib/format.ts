// Formatage unique pour toute l'interface.
const fcfa = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

/** 25000 → "25 000 FCFA" */
export const formatFCFA = (amount: number) => `${fcfa.format(amount)} FCFA`;

/** Timestamp ms → "21 nov. 2026" (heure de Libreville) */
export const formatDate = (ms: number, withTime = false) =>
  new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Africa/Libreville",
  }).format(ms);

/** Normalise un numéro gabonais en +241XXXXXXXX, ou null si invalide. */
export function normalizeGabonPhone(input: string): string | null {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("00241")) d = d.slice(5);
  else if (d.startsWith("241")) d = d.slice(3);
  return /^0\d{7,8}$/.test(d) || /^\d{8}$/.test(d) ? `+241${d}` : null;
}
