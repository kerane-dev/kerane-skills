// 03 · Pose le socle dans chaque dépôt. Ne remplace JAMAIS un fichier existant :
// les conflits sont posés en "<fichier>.kerane" pour fusion.
// Usage : node 03-structure.mjs <dossier-parent>
import fs from "node:fs";
import path from "node:path";
import { parseArgs, parentDir, repos, getConfig, copyTemplates, TEMPLATES, ok, warn, fail, info, title, rel, markDone } from "./_lib.mjs";

title("03 Structure");
const { pos } = parseArgs();
const parent = parentDir(pos);
const { name, accounts } = getConfig(parent);
if (!accounts) { fail("Modèle de comptes inconnu : relance 02-scaffold avec --accounts=user|org"); process.exit(1); }
const r = repos(parent);

const plan = [
  [r.backend, ["backend", `backend-${accounts}`]],
  [r.frontend, ["web"]],
  [r.admin, ["web", "admin"]],
];

const toMerge = [];
for (const [dir, sets] of plan) {
  if (!fs.existsSync(dir)) { fail(`${rel(parent, dir)} absent : relance 02-scaffold`); process.exit(1); }
  info(rel(parent, dir));
  for (const set of sets) {
    const res = copyTemplates(path.join(TEMPLATES, set), dir);
    res.created.forEach((f) => ok(`  créé   ${rel(dir, f)}`));
    res.toMerge.forEach((f) => { warn(`  existe ${rel(dir, f)} → ${rel(dir, f)}.kerane`); toMerge.push(rel(parent, f)); });
  }
}

// Remplace le nom du projet dans les fichiers posés
for (const [role, dir] of Object.entries(r)) {
  for (const f of ["CLAUDE.md", "scripts/sync-api.mjs"]) {
    const p = path.join(dir, f);
    if (fs.existsSync(p)) fs.writeFileSync(p, fs.readFileSync(p, "utf8").replaceAll("__NAME__", name).replaceAll("__ROLE__", role));
  }
}

markDone(parent, "03-structure", { toMerge });
if (toMerge.length) info("Claude : fusionne chaque .kerane dans son fichier d'origine, puis supprime le .kerane.");
info(`Suivant : node 04-quality.mjs ${pos[0]}`);
