// Contrôle avant mise en production. Bloque si quelque chose ne va pas.
// Usage (racine du projet) : node predeploy.mjs [--skip-build]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const isWin = process.platform === "win32";
const sh = (cmd, args, inherit = false) => {
  const r = spawnSync(cmd, args, { stdio: inherit ? "inherit" : "pipe", encoding: "utf8", shell: isWin });
  return { code: r.status ?? 1, out: ((r.stdout || "") + (r.stderr || "")).trim() };
};
const skipBuild = process.argv.includes("--skip-build");
let blocking = 0;
const ok = (m) => console.log("✔ " + m);
const ko = (m) => { console.log("✖ " + m); blocking++; };
const warn = (m) => console.log("⚠ " + m);

console.log("━━ predeploy ━━");

// Git
const branch = sh("git", ["rev-parse", "--abbrev-ref", "HEAD"]).out;
branch === "main" ? ok("branche main") : warn(`branche ${branch} (la prod se déploie depuis main)`);
sh("git", ["status", "--porcelain"]).out ? ko("modifications non commitées") : ok("arbre Git propre");
sh("git", ["fetch", "--quiet"]);
const behind = sh("git", ["rev-list", "--count", "HEAD..@{u}"]).out;
if (/^\d+$/.test(behind) && Number(behind) > 0) ko(`${behind} commit(s) distant(s) non récupérés : git pull`);

// Fichiers attendus
for (const f of ["vercel.json", ".env.example", "scripts/secu.mjs"]) fs.existsSync(f) ? ok(f) : warn(`${f} absent`);
const vercel = fs.existsSync("vercel.json") ? JSON.parse(fs.readFileSync("vercel.json", "utf8")) : {};
/convex deploy/.test(vercel.buildCommand || "") ? ok("buildCommand déploie Convex") : warn("buildCommand ne lance pas convex deploy");

// Qualité
for (const [name, args] of [["typecheck", ["typecheck"]], ["secu", ["secu"]], ["tests", ["test"]], ...(skipBuild ? [] : [["build", ["build"]]])]) {
  console.log(`\n› pnpm ${args.join(" ")}`);
  sh("pnpm", args, true).code === 0 ? ok(name) : ko(`${name} échoue`);
}

// Dépendances vulnérables (prod)
const audit = sh("pnpm", ["audit", "--prod", "--audit-level=high"]);
audit.code === 0 ? ok("pnpm audit : aucune vulnérabilité haute") : warn("pnpm audit signale des vulnérabilités hautes : voir pnpm audit --prod");

// Variables Convex prod
const env = sh("pnpm", ["exec", "convex", "env", "list", "--prod"]);
if (env.code === 0) {
  const names = env.out.split(/\r?\n/).map((l) => l.split("=")[0].trim());
  for (const v of ["BETTER_AUTH_SECRET", "SITE_URL"]) names.includes(v) ? ok(`convex prod : ${v}`) : ko(`convex prod : ${v} manquant`);
  if (fs.existsSync("convex/payments.ts"))
    for (const v of ["MOMO_PROVIDER", "MOMO_SECRET", "MOMO_WEBHOOK_SECRET"]) names.includes(v) ? ok(`convex prod : ${v}`) : ko(`convex prod : ${v} manquant`);
} else warn("impossible de lire les variables Convex prod (connecte-toi : pnpm exec convex login)");

console.log(blocking ? `\n⛔ ${blocking} point(s) bloquant(s). Pas de mise en prod.` : "\n✅ Prêt pour la prod : git push (Vercel déploie Convex + front).");
process.exit(blocking ? 1 : 0);
