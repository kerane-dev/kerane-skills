// 03 · Pose le socle SaaS : schéma (orgs, membres, abonnements, paiements),
// helpers d'auth, plans, formatage FCFA, CLAUDE.md, CI, en-têtes de sécurité.
// Ne remplace JAMAIS un fichier existant : les conflits sont écrits en "<fichier>.kerane".
// Usage : node 03-structure.mjs <dossier-projet>
import path from "node:path";
import { parseArgs, projectDir, copyTemplates, TEMPLATES, ok, warn, info, title, rel, markDone } from "./_lib.mjs";

title("03 Structure");
const { pos } = parseArgs();
const dir = projectDir(pos);
const { created, toMerge, same } = copyTemplates(path.join(TEMPLATES, "saas"), dir);

created.forEach((f) => ok(`créé   ${rel(dir, f)}`));
same.forEach((f) => ok(`à jour ${rel(dir, f)}`));
toMerge.forEach((f) => warn(`existe ${rel(dir, f)} → template posé dans ${rel(dir, f)}.kerane (à fusionner)`));

markDone(dir, "03-structure", { created: created.length, toMerge: toMerge.map((f) => rel(dir, f)) });
if (toMerge.length) {
  info("Claude : fusionne chaque .kerane dans son fichier d'origine, puis supprime le .kerane.");
}
info(`Suivant : node 04-quality.mjs ${pos[0] || "."}`);
