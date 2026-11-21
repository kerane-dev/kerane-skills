// 05 · Sécurité : .gitignore des secrets, script d'audit dans le projet,
// hook pre-commit qui bloque les commits dangereux, premier audit.
// Usage : node 05-security.mjs <dossier-projet> [--no-install]
import fs from "node:fs";
import path from "node:path";
import { run, parseArgs, projectDir, readJSON, writeJSON, SKILL_DIR, ok, warn, fail, info, title, markDone } from "./_lib.mjs";

title("05 Sécurité");
const { pos, flags } = parseArgs();
const dir = projectDir(pos);

// 1. .gitignore
const gi = path.join(dir, ".gitignore");
let content = fs.existsSync(gi) ? fs.readFileSync(gi, "utf8") : "";
const needed = [".env", ".env.*", "!.env.example", ".env.local", "*.pem", ".vercel", "*.kerane"];
const missing = needed.filter((l) => !content.split(/\r?\n/).includes(l));
if (missing.length) {
  content += (content.endsWith("\n") || !content ? "" : "\n") + "\n# Secrets (kerane)\n" + missing.join("\n") + "\n";
  fs.writeFileSync(gi, content);
  ok(`.gitignore : ajout ${missing.join(", ")}`);
} else ok(".gitignore déjà sécurisé");

// 2. Copie du script d'audit (source : skill secu, à côté de ce skill)
const auditSrc = path.resolve(SKILL_DIR, "..", "secu", "scripts", "secu.mjs");
const auditDst = path.join(dir, "scripts", "secu.mjs");
if (fs.existsSync(auditSrc)) {
  fs.mkdirSync(path.dirname(auditDst), { recursive: true });
  fs.copyFileSync(auditSrc, auditDst);
  ok("scripts/secu.mjs installé (copie du skill secu)");
} else fail(`Skill secu introuvable (${auditSrc}). Installe tout l'arsenal.`);

// 3. Hook pre-commit
const pkgPath = path.join(dir, "package.json");
const pkg = readJSON(pkgPath);
pkg["simple-git-hooks"] ||= { "pre-commit": "node scripts/secu.mjs --staged" };
pkg.scripts ||= {};
pkg.scripts.prepare ||= "simple-git-hooks";
writeJSON(pkgPath, pkg);
ok("pre-commit : node scripts/secu.mjs --staged");

if (!flags["no-install"]) {
  const r = run("pnpm", ["add", "-D", "simple-git-hooks"], { cwd: dir, inherit: true });
  if (r.code === 0 && fs.existsSync(path.join(dir, ".git"))) run("pnpm", ["exec", "simple-git-hooks"], { cwd: dir });
  r.code === 0 ? ok("simple-git-hooks installé") : warn("simple-git-hooks non installé");
}

// 4. Premier audit
info("Audit initial :");
const a = run("node", [auditDst], { cwd: dir, inherit: true });
a.code === 0 ? ok("Audit OK") : warn("L'audit signale des problèmes : corrige-les avant le premier commit.");
markDone(dir, "05-security");
info(`Suivant : node 06-git.mjs ${pos[0] || "."} [--github]`);
