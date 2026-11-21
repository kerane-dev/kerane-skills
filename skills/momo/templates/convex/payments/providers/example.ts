// Adaptateur MODÈLE. Copier ce fichier (singpay.ts, pvit.ts...) et remplacer
// chaque TODO par ce que dit la doc API officielle de l'agrégateur.
// Ne jamais inventer un format : si la doc manque, demander à Kerane de la fournir.
import type { PaymentProvider } from "../provider";
import { safeEqual } from "../provider";

const BASE_URL = "https://api.exemple-agregateur.ga"; // TODO : URL réelle (sandbox puis prod)

export const exampleProvider: PaymentProvider = {
  name: "example",

  async initiate({ reference, amount, phone, operator, description }) {
    const res = await fetch(`${BASE_URL}/v1/payments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.MOMO_SECRET}`, // TODO : schéma d'auth réel
      },
      body: JSON.stringify({
        // TODO : noms de champs réels
        reference,
        amount,
        msisdn: phone.replace("+", ""),
        operator,
        description,
        callback_url: `${process.env.CONVEX_SITE_URL}/payments/webhook`,
      }),
    });
    if (!res.ok) throw new Error(`Agrégateur ${res.status} : ${(await res.text()).slice(0, 200)}`);
    const data = (await res.json()) as { id?: string; transaction_id?: string };
    const providerRef = data.id ?? data.transaction_id; // TODO
    if (!providerRef) throw new Error("Réponse agrégateur sans identifiant de transaction");
    return { providerRef };
  },

  async parseWebhook(req) {
    // TODO : vérification réelle (signature HMAC, secret en en-tête, IP...)
    const secret = req.headers.get("x-webhook-secret") ?? "";
    if (!process.env.MOMO_WEBHOOK_SECRET || !safeEqual(secret, process.env.MOMO_WEBHOOK_SECRET)) return null;
    const raw = await req.text();
    const body = JSON.parse(raw) as { reference?: string; id?: string; status?: string };
    return {
      reference: body.reference,
      providerRef: body.id,
      status: body.status === "SUCCESS" ? "success" : "failed", // TODO : valeurs réelles
      raw,
    };
  },

  async checkStatus(providerRef) {
    const res = await fetch(`${BASE_URL}/v1/payments/${providerRef}`, {
      headers: { Authorization: `Bearer ${process.env.MOMO_SECRET}` },
    });
    if (!res.ok) return "pending";
    const { status } = (await res.json()) as { status?: string };
    return status === "SUCCESS" ? "success" : status === "FAILED" ? "failed" : "pending"; // TODO
  },
};
