// 07 · Préparation du déploiement : Vercel (frontend + admin, si demandé) et
// liste des réglages manuels (Convex prod, secrets, domaines).
// Usage : node 07-deploy.mjs <dossier-parent> [--vercel]
import fs from "node:fs";
import path from "node:path";
import { run, has, parseArgs, parentDir, repos, getConfig, ok, warn, info, title, markDone } from "./_lib.mjs";

title("07 Déploiement");
const { pos, flags } = parseArgs();
const parent = parentDir(pos);
const { name } = getConfig(parent);
const r = repos(parent);

if (flags.vercel) {
  for (const dir of [r.frontend, r.admin]) {
    if (!has("vercel")) { warn("vercel CLI absent"); break; }
    if (fs.existsSync(path.join(dir, ".vercel", "project.json"))) { ok(`${path.basename(dir)} déjà lié à Vercel`); continue; }
    run("vercel", ["link", "--yes"], { cwd: dir, inherit: true }).code === 0 ? ok(`${path.basename(dir)} lié à Vercel`) : warn(`${path.basename(dir)} : vercel link a échoué`);
  }
} else info("Vercel non lié (relance avec --vercel quand tu veux mettre en ligne).");

info("Reste à faire à la main (une seule fois) :");
console.log(`
  BACKEND (${name}-backend)
  1. Dashboard Convex → Settings → Generate Production Deploy Key
  2. GitHub → ${name}-backend → Settings → Secrets → Actions : CONVEX_DEPLOY_KEY = <clé>
     (la CI déploie Convex à chaque push sur main)
  3. Secrets Convex prod :
       pnpm exec convex env set --prod BETTER_AUTH_SECRET <valeur>
       pnpm exec convex env set --prod SITE_URL https://app.<domaine>
       pnpm exec convex env set --prod ADMIN_URL https://admin.<domaine>
       pnpm exec convex env set --prod SUPER_ADMIN_EMAILS ton@email.com

  FRONTEND et ADMIN (Vercel)
  4. Variables Vercel : VITE_CONVEX_URL et VITE_CONVEX_SITE_URL (URL de prod Convex)
  5. Domaines : app.<domaine> → ${name}-frontend, admin.<domaine> → ${name}-admin

  À CHAQUE CHANGEMENT DU BACKEND
  6. Dans ${name}-backend : pnpm sync-api  (met à jour src/convex/api.ts du frontend et de l'admin)
`);
markDone(parent, "07-deploy", { vercel: !!flags.vercel });
ok("Pipeline lance terminée");
