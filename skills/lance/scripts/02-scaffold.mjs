// 02 · Crée le projet TanStack Start + Convex.
// Usage : node 02-scaffold.mjs <nom-du-projet> [--template=tanstack-start]
// Si le dossier contient déjà un package.json, l'étape est ignorée (idempotent).
import fs from "node:fs";
import path from "node:path";
import { run, parseArgs, ok, fail, info, title, markDone } from "./_lib.mjs";

title("02 Scaffold");
const { pos, flags } = parseArgs();
const name = pos[0];
if (!name || !/^[a-z0-9][a-z0-9-]*$/.test(name)) {
  fail("Donne un nom en kebab-case : node 02-scaffold.mjs mon-saas");
  process.exit(1);
}
const dir = path.resolve(name);
const template = flags.template || "tanstack-start";

if (fs.existsSync(path.join(dir, "package.json"))) {
  ok(`Projet déjà présent : ${dir} (étape ignorée)`);
} else {
  info(`pnpm create convex@latest ${name} -t ${template}`);
  info("Le CLI peut poser des questions : réponds-y dans le terminal.");
  const r = run("pnpm", ["create", "convex@latest", name, "-t", template], { inherit: true });
  if (r.code !== 0 || !fs.existsSync(path.join(dir, "package.json"))) {
    fail("Le scaffold a échoué. Vérifie la commande actuelle sur docs.convex.dev/quickstart/tanstack-start");
    process.exit(1);
  }
  ok("Projet créé");
}

const pkg = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
for (const d of ["@tanstack/react-start", "convex"]) {
  deps[d] ? ok(`${d} ${deps[d]}`) : fail(`${d} manquant dans package.json`);
}
markDone(dir, "02-scaffold", { template });
info(`Suivant : node 03-structure.mjs ${name}`);
