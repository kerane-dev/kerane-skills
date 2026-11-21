// Interface commune à tous les agrégateurs Mobile Money.
// Changer d'agrégateur = écrire un nouvel adaptateur dans ./providers/, rien d'autre.
export type Operator = "airtel" | "moov";

export type InitiateInput = {
  reference: string; // notre référence unique
  amount: number; // entier FCFA
  phone: string; // +241XXXXXXXX
  operator: Operator;
  description: string;
};

export type WebhookEvent = {
  reference?: string;
  providerRef?: string;
  status: "success" | "failed";
  raw: string; // payload brut, pour paymentEvents
};

export interface PaymentProvider {
  name: string;
  /** Déclenche le push USSD sur le téléphone du client. */
  initiate(input: InitiateInput): Promise<{ providerRef: string }>;
  /** Vérifie l'authenticité du webhook et le traduit. null = rejet (401). */
  parseWebhook(req: Request): Promise<WebhookEvent | null>;
  /** Interroge l'agrégateur quand le webhook n'arrive pas. */
  checkStatus(providerRef: string): Promise<"pending" | "success" | "failed">;
}

import { exampleProvider } from "./providers/example";

/** Sélection par variable d'environnement Convex MOMO_PROVIDER. */
export function getProvider(): PaymentProvider {
  const name = process.env.MOMO_PROVIDER ?? "example";
  const providers: Record<string, PaymentProvider> = {
    example: exampleProvider,
    // singpay: singpayProvider,
    // pvit: pvitProvider,
  };
  const p = providers[name];
  if (!p) throw new Error(`Agrégateur inconnu : ${name}`);
  return p;
}

/** Comparaison à temps constant pour les secrets de webhook. */
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
