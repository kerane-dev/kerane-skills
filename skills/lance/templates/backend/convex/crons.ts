import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Sécurité : purge du journal (> 90 jours) et des compteurs de limitation expirés
crons.daily("security cleanup", { hourUTC: 2, minuteUTC: 17 }, internal.security.cleanup, {});

export default crons;
