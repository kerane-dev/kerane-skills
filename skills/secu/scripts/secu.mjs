#!/usr/bin/env node
// Audit sécurité statique d'un projet TanStack Start + Convex. Zéro dépendance.
// Usage : node scripts/secu.mjs [--staged] [--json]
//   --staged : n'analyse que les fichiers indexés par git (hook pre-commit)
// Code de sortie 1 s'il y a au moins une ERREUR.
// Ignorer une ligne précise : ajouter le commentaire  // secu-ok: <raison>
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const args = new Set(process.argv.slice(2));
const findings = [];
const add = (level, file, line, rule, msg) => findings.push({ level, file, line, rule, msg });

const git = (...a) => {
  const r = spawnSync("git", a, { cwd: root, encoding: "utf8" });
  return r.status === 0 ? r.stdout.split(/\r?\n/).filter(Boolean) : null;
};

// ── Fichiers à analyser ───────────────────────────────────────────
const IGNORE = /(^|\/)(node_modules|\.git|dist|\.output|\.vercel|\.tanstack|\.nitro|coverage|_generated)(\/|$)/;
let files = args.has("--staged") ? git("diff", "--cached", "--name-only", "--diff-filter=ACM") : git("ls-files", "-co", "--exclude-standard");
if (!files) {
  files = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(path.join(root, d), { withFileTypes: true })) {
      const r = d ? `${d}/${e.name}` : e.name;
      if (IGNORE.test(r)) continue;
      e.isDirectory() ? walk(r) : files.push(r);
    }
  };
  walk("");
}
files = files.map((f) => f.split(path.sep).join("/")).filter((f) => !IGNORE.test(f) && fs.existsSync(path.join(root, f)));

const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const lineOf = (src, idx) => src.slice(0, idx).split("\n").length;
const allowed = (src, line) => /secu-ok/.test(src.split("\n")[line - 1] || "");

// ── 1. Fichiers .env versionnés ──────────────────────────────────
const tracked = git("ls-files") || [];
for (const f of (args.has("--staged") ? files : tracked)) {
  const base = f.split("/").pop();
  if (/^\.env(\..+)?$/.test(base) && base !== ".env.example") add("error", f, 0, "env-tracked", "Fichier .env versionné : retire-le (git rm --cached) et change les secrets qu'il contient.");
}

// ── 2. Secrets en dur ─────────────────────────────────────────────
const SECRET_PATTERNS = [
  [/-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/, "clé privée"],
  [/\b(sk|rk)_(live|test)_[0-9a-zA-Z]{16,}/, "clé Stripe/agrégateur"],
  [/\bAKIA[0-9A-Z]{16}\b/, "clé AWS"],
  [/\bgh[pousr]_[A-Za-z0-9]{30,}/, "token GitHub"],
  [/\bxox[baprs]-[A-Za-z0-9-]{10,}/, "token Slack"],
  [/\bAIza[0-9A-Za-z_-]{35}\b/, "clé Google"],
  [/\bgsk_[A-Za-z0-9]{20,}/, "clé Groq"],
  [/\bsk-(proj-|ant-)?[A-Za-z0-9_-]{20,}/, "clé OpenAI/Anthropic"],
  [/(prod|dev):[a-z]+-[a-z]+-\d+\|[A-Za-z0-9=]{20,}/, "CONVEX_DEPLOY_KEY"],
  [/(secret|password|passwd|api[_-]?key|token)\s*[:=]\s*["'`][^"'`\s]{12,}["'`]/i, "secret assigné en dur"],
];
const TEXT = /\.(m?[jt]sx?|cjs|json|ya?ml|toml|md|env.*|html|css|sh|ps1)$|^\.env/;
for (const f of files) {
  const base = f.split("/").pop();
  if (!TEXT.test(base) || base === ".env.example" || f === "scripts/secu.mjs" || /pnpm-lock|package-lock/.test(base)) continue;
  const src = read(f);
  if (src.length > 2_000_000) continue;
  src.split("\n").forEach((l, i) => {
    if (/secu-ok/.test(l)) return;
    for (const [re, label] of SECRET_PATTERNS) if (re.test(l)) { add("error", f, i + 1, "secret", `Possible ${label} en dur. Mets-le dans convex env.`); break; }
  });
}

// ── 3. Fonctions Convex ───────────────────────────────────────────
const convexFiles = files.filter((f) => /^convex\/.+\.ts$/.test(f) && !/\.test\.ts$|\.d\.ts$|^convex\/(schema|crons|auth\.config|convex\.config)\.ts$/.test(f));
const DEF = /export\s+(?:const|default)\s*(\w*)\s*=?\s*(query|mutation|action|internalQuery|internalMutation|internalAction|httpAction)\s*\(/g;
for (const f of convexFiles) {
  const src = read(f);
  const defs = [...src.matchAll(DEF)];
  defs.forEach((m, i) => {
    const start = m.index, end = defs[i + 1]?.index ?? src.length;
    const body = src.slice(start, end), line = lineOf(src, start);
    const [, name, kind] = m;
    const label = `${f.replace(/^convex\//, "").replace(/\.ts$/, "")}.${name || "default"}`;
    const isPublic = ["query", "mutation", "action"].includes(kind);
    if (allowed(src, line)) return;

    if (kind !== "httpAction" && !/\bargs\s*:/.test(body)) add("error", f, line, "no-args", `${label} : pas de validateur "args". Ajoute args: { ... } avec v.*.`);
    if (isPublic && !/require(User|Member|Account|Admin|SuperAdmin)\s*\(|currentAccount\s*\(|getUserIdentity\s*\(/.test(body))
      add("warn", f, line, "no-auth", `${label} est publique sans garde d'accès (requireUser, requireAccount, requireAdmin...). Si c'est voulu (données publiques), ajoute // secu-ok: public sur la ligne de déclaration.`);
    if (/action$/i.test(kind) && /ctx\.db\./.test(body)) add("error", f, line, "db-in-action", `${label} : ctx.db n'existe pas dans une action. Passe par ctx.runQuery / ctx.runMutation.`);
    if (/(query|mutation)$/i.test(kind) && /\bfetch\s*\(/.test(body)) add("error", f, line, "fetch-in-query", `${label} : fetch interdit dans une query/mutation. Utilise une action.`);
    if (isPublic && kind === "mutation" && /(payment|pay|sms|otp|invite|message|email|send|signup|register|verify)/i.test(name || f) && !/rateLimit\s*\(/.test(body))
      add("warn", f, line, "no-rate-limit", `${label} : mutation sensible sans rateLimit(ctx, ...). Risque de spam ou d'abus.`);
    if (/action$/i.test(kind) && /fetch\s*\(\s*(args|url|input|body)\b/.test(body)) add("warn", f, line, "ssrf", `${label} : fetch vers une URL fournie par le client. Valide l'hôte (liste autorisée).`);
    if (isPublic && kind === "mutation" && /args\s*:\s*\{[^}]*\b(amount|price|montant|prix)\s*:/.test(body))
      add("warn", f, line, "client-amount", `${label} reçoit un montant du client. Le prix doit être calculé côté serveur (convex/lib/plans.ts, skill tarifgabon).`);
  });

  const lines = src.split("\n");
  lines.forEach((l, i) => {
    if (/secu-ok/.test(l)) return;
    if (/Math\.random\(\)/.test(l)) add("warn", f, i + 1, "weak-random", "Math.random() : pour un token, une référence ou un code, utilise crypto.randomUUID() / crypto.getRandomValues().");
    if (/console\.(log|info|warn|error)\([^)]*\b(password|token|secret|identity|otp|code)\b/i.test(l)) add("warn", f, i + 1, "log-sensitive", "Log qui semble contenir une donnée sensible : masque-la (mask()) ou retire-la.");
    if (/ctx\.db\.query\([^)]*\)\s*\.filter\(/.test(l) || (/^\s*\.filter\(/.test(l) && /ctx\.db\.query/.test(lines.slice(Math.max(0, i - 3), i).join("")))) {
      add("warn", f, i + 1, "filter-no-index", "ctx.db.query(...).filter() : crée un index et utilise .withIndex().");
    }
    if (/\.collect\(\)/.test(l)) add("info", f, i + 1, "collect", ".collect() : OK si la liste est bornée, sinon .paginate() ou .take(n).");
  });
}

// ── 3b. Code dangereux (partout) ──────────────────────────────────
for (const f of files.filter((f) => /\.(m?[jt]sx?)$/.test(f) && f !== "scripts/secu.mjs")) {
  read(f).split("\n").forEach((l, i) => {
    if (/secu-ok/.test(l)) return;
    if (/\beval\s*\(|new\s+Function\s*\(/.test(l)) add("error", f, i + 1, "eval", "eval / new Function : exécution de code arbitraire.");
    if (/(window\.)?location(\.href)?\s*=\s*[^;]*(searchParams|params|query|redirect|next)\b/.test(l)) add("warn", f, i + 1, "open-redirect", "Redirection vers une URL venant de l'URL : n'accepte que des chemins internes (commençant par /).");
  });
}

// ── 4. Front : secrets exposés ────────────────────────────────────
for (const f of files.filter((f) => /^(src|app)\/.+\.[jt]sx?$/.test(f))) {
  const src = read(f);
  src.split("\n").forEach((l, i) => {
    if (/secu-ok/.test(l)) return;
    const m = l.match(/import\.meta\.env\.(VITE_\w*(SECRET|PRIVATE|PASSWORD|TOKEN)\w*)/);
    if (m) add("error", f, i + 1, "public-secret", `${m[1]} est exposé au navigateur (préfixe VITE_).`);
    if (/dangerouslySetInnerHTML/.test(l)) add("warn", f, i + 1, "xss", "dangerouslySetInnerHTML : assure-toi que le contenu est assaini.");
  });
}
for (const f of files.filter((f) => /^\.env/.test(f.split("/").pop()))) {
  read(f).split("\n").forEach((l, i) => {
    if (/^VITE_\w*(SECRET|PRIVATE|PASSWORD|TOKEN)\w*\s*=/.test(l)) add("error", f, i + 1, "public-secret", "Variable VITE_ qui ressemble à un secret : elle finira dans le navigateur.");
  });
}

// ── Rapport ───────────────────────────────────────────────────────
const order = { error: 0, warn: 1, info: 2 };
findings.sort((a, b) => order[a.level] - order[b.level] || a.file.localeCompare(b.file) || a.line - b.line);
const errors = findings.filter((x) => x.level === "error").length;
const warns = findings.filter((x) => x.level === "warn").length;

if (args.has("--json")) console.log(JSON.stringify({ errors, warns, findings }, null, 2));
else {
  const icon = { error: "✖", warn: "⚠", info: "·" };
  for (const x of findings) console.log(`${icon[x.level]} [${x.rule}] ${x.file}${x.line ? ":" + x.line : ""}  ${x.msg}`);
  console.log(`\nsecu : ${errors} erreur(s), ${warns} avertissement(s), ${files.length} fichier(s) analysé(s).`);
}
process.exit(errors ? 1 : 0);
