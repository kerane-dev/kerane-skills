// Contrôle avant mise en production, à lancer dans CHAQUE dépôt à déployer.
// Reconnaît le dépôt : backend (dossier convex/) ou frontend/admin.
// Usage : node predeploy.mjs [--skip-build]
import fs from "node:fs";
import { spawnSync } from "node:child_process";

const isWin = process.platform === "win32";
const sh = (cmd, args, inherit = false) => {
  const r = spawnSync(cmd, args, { stdio: inherit ? "inherit" : "pipe", encoding: "utf8", shell: isWin });
  return { code: r.status ?? 1, out: ((r.stdout || "") + (r.stderr || "")).trim() };
};
let blocking = 0;
const ok = (m) => console.log("✔ " + m);
const ko = (m) => { console.log("✖ " + m); blocking++; };
const warn = (m) => console.log("⚠ " + m);
const backend = fs.existsSync("convex");
console.log(`━━ predeploy (${backend ? "backend" : "frontend / admin"}) ━━`);

// Git
const branch = sh("git", ["rev-parse", "--abbrev-ref", "HEAD"]).out;
branch === "main" ? ok("branche main") : warn(`branche ${branch} : la prod se déploie depuis main`);
sh("git", ["status", "--porcelain"]).out ? ko("modifications non commitées") : ok("arbre Git propre");
sh("git", ["fetch", "--quiet"]);
const behind = sh("git", ["rev-list", "--count", "HEAD..@{u}"]).out;
if (/^\d+$/.test(behind) && Number(behind) > 0) ko(`${behind} commit(s) distant(s) non récupérés : git pull`);

// Contrôles du dépôt (typecheck, 200 lignes, sécurité, [design], tests)
console.log("\n› pnpm check");
sh("pnpm", ["check"], true).code === 0 ? ok("pnpm check") : ko("pnpm check échoue");
if (!backend && !process.argv.includes("--skip-build")) {
  console.log("\n› pnpm build");
  sh("pnpm", ["build"], true).code === 0 ? ok("build") : ko("build échoue");
}
const audit = sh("pnpm", ["audit", "--prod", "--audit-level=high"]);
audit.code === 0 ? ok("pnpm audit : aucune vulnérabilité haute") : warn("pnpm audit signale des vulnérabilités hautes : pnpm audit --prod");

if (backend) {
  const ci = fs.existsSync(".github/workflows/ci.yml") ? fs.readFileSync(".github/workflows/ci.yml", "utf8") : "";
  /convex deploy/.test(ci) ? ok("CI : déploiement Convex sur main") : ko("CI sans job convex deploy");
  const env = sh("pnpm", ["exec", "convex", "env", "list", "--prod"]);
  if (env.code === 0) {
    const names = env.out.split(/\r?\n/).map((l) => l.split("=")[0].trim());
    const needed = ["BETTER_AUTH_SECRET", "SITE_URL", "ADMIN_URL", "SUPER_ADMIN_EMAILS", ...(fs.existsSync("convex/payments.ts") ? ["MOMO_PROVIDER", "MOMO_SECRET", "MOMO_WEBHOOK_SECRET"] : [])];
    for (const v of needed) names.includes(v) ? ok(`convex prod : ${v}`) : ko(`convex prod : ${v} manquant`);
  } else warn("variables Convex prod illisibles : pnpm exec convex login");
  const plans = fs.readFileSync("convex/lib/plans.ts", "utf8");
  if (fs.existsSync("convex/payments.ts") && !/^\s+\w+:\s*\{\s*name:/m.test(plans)) ko("paiements actifs mais aucun plan dans convex/lib/plans.ts (skill tarifgabon)");
} else {
  const api = fs.existsSync("src/convex/api.ts") ? fs.readFileSync("src/convex/api.ts", "utf8") : "";
  /Généré par pnpm sync-api/.test(api) ? ok("src/convex/api.ts synchronisé") : ko("src/convex/api.ts jamais synchronisé : pnpm sync-api dans le backend");
  const vj = fs.existsSync("vercel.json") ? fs.readFileSync("vercel.json", "utf8") : "";
  if (/"Content-Security-Policy"/.test(vj)) ok("CSP active");
  else if (/Content-Security-Policy-Report-Only/.test(vj)) warn("CSP encore en mode rapport : teste puis active-la (skill secu, attaques.md)");
  else ko("aucune CSP dans vercel.json");
}

console.log(blocking ? `\n⛔ ${blocking} point(s) bloquant(s). Pas de mise en prod.` : "\n✅ Prêt : git push.");
process.exit(blocking ? 1 : 0);
