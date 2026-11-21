// 07 · Vercel + Convex prod : lie le projet et liste ce qui reste à faire à la main.
// Usage : node 07-vercel.mjs <dossier-projet> [--link]
import fs from "node:fs";
import path from "node:path";
import { run, has, parseArgs, projectDir, ok, warn, info, title, markDone } from "./_lib.mjs";

title("07 Vercel");
const { pos, flags } = parseArgs();
const dir = projectDir(pos);

if (fs.existsSync(path.join(dir, "vercel.json"))) ok("vercel.json présent (buildCommand + en-têtes de sécurité)");
else warn("vercel.json absent : relance 03-structure");

if (flags.link) {
  if (!has("vercel")) warn("vercel CLI absent");
  else if (fs.existsSync(path.join(dir, ".vercel", "project.json"))) ok("projet déjà lié à Vercel");
  else {
    const r = run("vercel", ["link", "--yes"], { cwd: dir, inherit: true });
    r.code === 0 ? ok("projet lié à Vercel") : warn("vercel link a échoué");
  }
}

info("Reste à faire (une seule fois par projet) :");
console.log(`  1. Dashboard Convex → projet → Settings → Generate Production Deploy Key
  2. Vercel → projet → Settings → Environment Variables :
       CONVEX_DEPLOY_KEY = <clé>   (Production uniquement)
  3. Secrets côté Convex prod (jamais dans Vercel ni dans le code) :
       pnpm exec convex env set --prod BETTER_AUTH_SECRET <valeur>
       pnpm exec convex env set --prod SITE_URL https://<ton-domaine>
       pnpm exec convex env set --prod MOMO_SECRET <clé agrégateur>
  4. git push → Vercel déploie Convex puis le front automatiquement.
  5. Avant chaque mise en prod : skill deploy.`);
markDone(dir, "07-vercel");
ok("Pipeline lance terminée 🎉");
