#!/usr/bin/env node
// Installe l'arsenal de skills de Kerane pour Claude Code.
//   node install.mjs                 → global (~/.claude/skills), dispo dans tous les projets
//   node install.mjs --project=C:\dev\mon-saas   → seulement dans ce projet
//   node install.mjs --external      → ajoute aussi les skills communautaires recommandés
//   node install.mjs --list          → liste sans installer
// Relancer après un git pull pour mettre à jour.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(here, "skills");
const flags = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, "").split("="); return [k, v ?? true]; }));

const skills = fs.readdirSync(src, { withFileTypes: true }).filter((d) => d.isDirectory() && fs.existsSync(path.join(src, d.name, "SKILL.md"))).map((d) => d.name);

const EXTERNAL = [
  ["obra/superpowers", "méthode complète : brainstorm, plan, TDD, debug systématique, review"],
  ["get-convex/agent-skills", "recettes officielles Convex : auth, schéma, migrations, composants"],
];

if (flags.list) {
  console.log("Skills de l'arsenal :");
  for (const s of skills) {
    const d = fs.readFileSync(path.join(src, s, "SKILL.md"), "utf8").match(/^description:\s*(.+)$/m)?.[1] ?? "";
    console.log(`  /${s.padEnd(11)} ${d.slice(0, 90)}${d.length > 90 ? "…" : ""}`);
  }
  console.log("\nSkills communautaires (--external) :");
  EXTERNAL.forEach(([r, d]) => console.log(`  ${r.padEnd(24)} ${d}`));
  process.exit(0);
}

const dest = flags.project ? path.join(path.resolve(flags.project), ".claude", "skills") : path.join(os.homedir(), ".claude", "skills");
fs.mkdirSync(dest, { recursive: true });

for (const s of skills) {
  const target = path.join(dest, s);
  const existed = fs.existsSync(target);
  fs.rmSync(target, { recursive: true, force: true });
  fs.cpSync(path.join(src, s), target, { recursive: true });
  console.log(`${existed ? "↻ mis à jour" : "✔ installé "}  /${s}`);
}
console.log(`\n${skills.length} skills dans ${dest}`);

if (flags.external) {
  console.log("\nSkills communautaires :");
  for (const [repo] of EXTERNAL) {
    const args = ["dlx", "skills", "add", repo, "-a", "claude-code", "-y", "--copy", ...(flags.project ? [] : ["-g"])];
    console.log(`› pnpm ${args.join(" ")}`);
    const r = spawnSync("pnpm", args, { stdio: "inherit", shell: process.platform === "win32", cwd: flags.project ? path.resolve(flags.project) : process.cwd() });
    if (r.status !== 0) console.log(`⚠ ${repo} non installé (installe-le à la main avec la commande ci-dessus)`);
  }
}
console.log("\nRedémarre Claude Code, puis tape / pour voir tes skills. Commence par : /lance mon-projet");
