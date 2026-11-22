// 02 · Crée le dossier parent et les 3 dépôts : <nom>-backend, <nom>-frontend, <nom>-admin.
// Usage : node 02-scaffold.mjs <nom> --accounts=user|org [--no-install]
// Idempotent : un dépôt qui a déjà un package.json est laissé tel quel.
import fs from "node:fs";
import path from "node:path";
import { run, parseArgs, parentDir, repos, setConfig, writeJSON, ok, fail, info, warn, title, markDone } from "./_lib.mjs";

title("02 Scaffold");
const { pos, flags } = parseArgs();
const name = path.basename(pos[0] || "");
if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) { fail("Nom en kebab-case attendu : node 02-scaffold.mjs keran --accounts=org"); process.exit(1); }
if (!["user", "org"].includes(flags.accounts)) { fail("Précise le modèle de comptes : --accounts=user ou --accounts=org"); process.exit(1); }

const parent = parentDir(pos, true);
const r = repos(parent);
setConfig(parent, { name, accounts: flags.accounts });
const install = !flags["no-install"];

// ── Backend : Convex seul ─────────────────────────────────────────
if (fs.existsSync(path.join(r.backend, "package.json"))) ok(`${name}-backend déjà présent`);
else {
  fs.mkdirSync(r.backend, { recursive: true });
  writeJSON(path.join(r.backend, "package.json"), {
    name: `${name}-backend`, private: true, type: "module",
    scripts: { dev: "convex dev", deploy: "convex deploy" },
  });
  ok(`${name}-backend créé`);
  if (install) {
    run("pnpm", ["add", "convex", "convex-helpers", "better-auth", "@convex-dev/better-auth"], { cwd: r.backend, inherit: true });
    info("Connexion à Convex et création du projet (réponds aux questions) :");
    const c = run("pnpm", ["exec", "convex", "dev", "--once"], { cwd: r.backend, inherit: true });
    c.code === 0 ? ok("projet Convex initialisé") : warn("Convex non initialisé : lance plus tard `pnpm exec convex dev` dans le backend");
  }
}

// ── Frontend et admin : TanStack Start ────────────────────────────
for (const key of ["frontend", "admin"]) {
  const dir = r[key], label = `${name}-${key}`;
  if (fs.existsSync(path.join(dir, "package.json"))) { ok(`${label} déjà présent`); continue; }
  info(`pnpm create @tanstack/start@latest ${label}`);
  const s = run("pnpm", ["create", "@tanstack/start@latest", label], { cwd: parent, inherit: true });
  if (s.code !== 0 || !fs.existsSync(path.join(dir, "package.json"))) {
    fail(`${label} : le scaffold a échoué. Vérifie la commande actuelle sur tanstack.com/start puis relance.`);
    process.exit(1);
  }
  ok(`${label} créé`);
  if (install) {
    run("pnpm", ["add", "convex", "@convex-dev/react-query", "@tanstack/react-query", "better-auth", "@convex-dev/better-auth", "@phosphor-icons/react"], { cwd: dir, inherit: true });
    if (run("pnpm", ["remove", "lucide-react"], { cwd: dir }).code === 0) ok(`${label} : lucide-react retiré`);
  }
}

markDone(parent, "02-scaffold", { accounts: flags.accounts });
info(`Suivant : node 03-structure.mjs ${pos[0]}`);
