// Pose le module Mobile Money dans le dépôt <nom>-backend. N'écrase rien.
// Branche automatiquement les tables dans convex/schema.ts.
// Usage (dans le backend) : node add.mjs [dossier-backend]
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const { copyTemplates, ok, warn, info, title, rel, fail } = await import(pathToFileURL(path.join(here, "..", "..", "lance", "scripts", "_lib.mjs")).href);

title("momo add");
const dir = path.resolve(process.argv[2] || ".");
for (const f of ["convex/lib/plans.ts", "convex/lib/account.ts", "convex/schema.ts"]) {
  if (!fs.existsSync(path.join(dir, f))) { fail(`${f} introuvable : lance ce script dans un backend créé avec lance.`); process.exit(1); }
}

const { created, toMerge } = copyTemplates(path.join(here, "..", "templates"), dir);
created.forEach((f) => ok(`créé ${rel(dir, f)}`));
toMerge.forEach((f) => warn(`existe ${rel(dir, f)} → ${rel(dir, f)}.kerane à fusionner`));

// Branche les tables dans le schéma
const schemaPath = path.join(dir, "convex", "schema.ts");
let schema = fs.readFileSync(schemaPath, "utf8");
if (schema.includes("momoTables")) ok("schema.ts : tables Mobile Money déjà branchées");
else if (schema.includes("defineSchema({")) {
  const imports = [...schema.matchAll(/^import .*;$/gm)];
  const at = imports.length ? imports.at(-1).index + imports.at(-1)[0].length : 0;
  schema = schema.slice(0, at) + '\nimport { momoTables } from "./lib/momo-tables";' + schema.slice(at);
  schema = schema.replace("defineSchema({", "defineSchema({\n  ...momoTables,\n");
  fs.writeFileSync(schemaPath, schema);
  ok("schema.ts : ...momoTables ajouté");
} else warn("schema.ts : ajoute ...momoTables à la main dans defineSchema({ })");

// crons.ts (posé par lance) : on ajoute la ligne du cron Mobile Money
const cronsPath = path.join(dir, "convex", "crons.ts"), cronsTpl = path.join(dir, "convex", "crons.momo.ts");
if (fs.existsSync(cronsPath) && fs.existsSync(cronsTpl)) {
  let crons = fs.readFileSync(cronsPath, "utf8");
  if (!crons.includes("momo sweep pending") && crons.includes("const crons = cronJobs();")) {
    crons = crons.replace("const crons = cronJobs();", 'const crons = cronJobs();\n\n// Paiements bloqués : vérification auprès de l\'agrégateur + expiration\ncrons.interval("momo sweep pending", { minutes: 5 }, internal.payments.sweepPending, {});');
    fs.writeFileSync(cronsPath, crons);
    ok("crons.ts : cron Mobile Money ajouté");
  }
  if (fs.readFileSync(cronsPath, "utf8").includes("momo sweep pending")) fs.rmSync(cronsTpl);
}

// http.ts : renommé s'il n'existe pas, sinon à fusionner
for (const base of ["http", "crons"]) {
  const tpl = path.join(dir, "convex", `${base}.momo.ts`), real = path.join(dir, "convex", `${base}.ts`);
  if (!fs.existsSync(tpl)) continue;
  if (!fs.existsSync(real)) { fs.renameSync(tpl, real); ok(`convex/${base}.ts créé`); }
  else warn(`convex/${base}.ts existe : fusionne convex/${base}.momo.ts dedans puis supprime-le`);
}
info("Ensuite : écrire l'adaptateur de l'agrégateur d'après sa doc officielle, pnpm check, puis pnpm sync-api.");
