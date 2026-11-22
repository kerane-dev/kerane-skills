// Orchestrateur : enchaîne 01 → 07 pour créer <nom>/ avec ses 3 dépôts.
// S'arrête à la première étape qui échoue ou quand une fusion est nécessaire,
// et reprend là où il s'était arrêté.
// Usage : node lance.mjs <nom> --accounts=user|org [--vercel] [--no-github] [--no-install] [--from=04]
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs, fail, ok, info, title, readJSON } from "./_lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const { pos, flags } = parseArgs();
const name = pos[0];
if (!name) { fail("Usage : node lance.mjs <nom> --accounts=user|org [--vercel]"); process.exit(1); }
const parent = path.resolve(name);
const pass = (keys) => keys.filter((k) => flags[k]).map((k) => (flags[k] === true ? `--${k}` : `--${k}=${flags[k]}`));

const steps = [
  ["01", "01-preflight.mjs", []],
  ["02", "02-scaffold.mjs", [name, ...pass(["accounts", "no-install"])]],
  ["03", "03-structure.mjs", [parent]],
  ["04", "04-quality.mjs", [parent, ...pass(["no-install"])]],
  ["05", "05-security.mjs", [parent, ...pass(["no-install"])]],
  ["06", "06-git.mjs", [parent, ...pass(["no-github"])]],
  ["07", "07-deploy.mjs", [parent, ...pass(["vercel"])]],
];

const statePath = path.join(parent, ".kerane", "lance.json");
const done = () => (fs.existsSync(statePath) ? Object.keys(readJSON(statePath).steps) : []);
const from = flags.from ? String(flags.from).padStart(2, "0") : null;

title(`lance ${name}`);
for (const [id, file, args] of steps) {
  const already = done().some((d) => d.startsWith(id));
  if ((from && id < from) || (!from && already && id !== "01")) { ok(`${id} déjà fait`); continue; }
  const r = spawnSync(process.execPath, [path.join(here, file), ...args], { stdio: "inherit" });
  if (r.status !== 0) { fail(`Arrêt à l'étape ${id}. Corrige puis relance : node lance.mjs ${name} --from=${id}`); process.exit(1); }
  if (id === "03") {
    const merge = readJSON(statePath).steps["03-structure"]?.toMerge || [];
    if (merge.length) {
      info(`Pause : ${merge.length} fichier(s) à fusionner (${merge.join(", ")}).`);
      info(`Après la fusion : node lance.mjs ${name} --from=04`);
      process.exit(0);
    }
  }
}
ok(`Projet ${name} prêt : ${name}-backend, ${name}-frontend, ${name}-admin`);
