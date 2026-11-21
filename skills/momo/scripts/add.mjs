// Pose le module Mobile Money dans un projet créé avec lance. N'écrase rien.
// Usage : node add.mjs [dossier-projet]
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const lib = await import(pathToFileURL(path.join(here, "..", "..", "lance", "scripts", "_lib.mjs")).href);
const { copyTemplates, ok, warn, info, title, rel, fail } = lib;

title("momo add");
const dir = path.resolve(process.argv[2] || ".");
if (!fs.existsSync(path.join(dir, "convex", "lib", "plans.ts"))) {
  fail("convex/lib/plans.ts introuvable : ce projet n'a pas le socle lance (étape 03).");
  process.exit(1);
}
const { created, toMerge } = copyTemplates(path.join(here, "..", "templates"), dir);
created.forEach((f) => ok(`créé ${rel(dir, f)}`));
toMerge.forEach((f) => warn(`existe ${rel(dir, f)} → ${rel(dir, f)}.kerane à fusionner`));
info("Claude : fusionne http.momo.ts dans http.ts et crons.momo.ts dans crons.ts (ou renomme-les s'ils n'existent pas).");
info("Puis : écrire l'adaptateur de l'agrégateur choisi d'après sa doc officielle.");
