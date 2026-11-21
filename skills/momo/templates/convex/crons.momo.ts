// À FUSIONNER dans convex/crons.ts
import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Paiements bloqués : vérification auprès de l'agrégateur + expiration
crons.interval("momo sweep pending", { minutes: 5 }, internal.payments.sweepPending, {});

// TODO (skill momo, section Renouvellement) :
// crons.daily("rappels renouvellement", { hourUTC: 8, minuteUTC: 0 }, internal.billing.sendReminders, {});
// crons.daily("abonnements échus", { hourUTC: 0, minuteUTC: 15 }, internal.billing.expireSubscriptions, {});

export default crons;
