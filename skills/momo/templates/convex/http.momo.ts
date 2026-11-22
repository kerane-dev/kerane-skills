// À FUSIONNER dans convex/http.ts (qui contient souvent déjà les routes Better Auth).
import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { getProvider } from "./payments/provider";

const http = httpRouter();

http.route({
  path: "/payments/webhook",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const provider = getProvider();
    const event = await provider.parseWebhook(req);
    if (!event) {
      await ctx.runMutation(internal.security.log, { type: "payment.webhook_rejected", details: provider.name });
      return new Response("unauthorized", { status: 401 });
    }
    await ctx.runMutation(internal.payments.fromWebhook, { provider: provider.name, ...event });
    return new Response("ok", { status: 200 });
  }),
});

export default http;
