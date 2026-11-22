// Génère le contrat d'API du backend et le copie dans le frontend et l'admin.
// Usage (dans __NAME__-backend) : pnpm sync-api
// À lancer après chaque changement de fonction publique Convex.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const isWin = process.platform === "win32";
const parent = path.resolve("..");
const targets = ["__NAME__-frontend", "__NAME__-admin"].map((r) => path.join(parent, r, "src", "convex", "api.ts"));
const before = new Set(fs.readdirSync("."));

console.log("› pnpm exec convex-helpers ts-api-spec");
const r = spawnSync("pnpm", ["exec", "convex-helpers", "ts-api-spec"], { stdio: "inherit", shell: isWin });
if (r.status !== 0) {
  console.log("✖ Génération échouée. Vérifie `pnpm exec convex-helpers ts-api-spec --help` et docs.convex.dev/production/multiple-repos");
  process.exit(1);
}

// Le fichier généré : un nouveau .ts à la racine (souvent api.ts ou convexApi<timestamp>.ts)
const generated = fs.readdirSync(".").filter((f) => f.endsWith(".ts") && !before.has(f));
const file = generated[0] ?? (fs.existsSync("api.ts") ? "api.ts" : null);
if (!file) { console.log("✖ Fichier généré introuvable à la racine du backend."); process.exit(1); }

const content = "// Généré par pnpm sync-api dans __NAME__-backend. Ne pas modifier à la main.\n" + fs.readFileSync(file, "utf8");
for (const t of targets) {
  if (!fs.existsSync(path.dirname(path.dirname(t)))) { console.log(`⚠ ${t} : dépôt absent, ignoré`); continue; }
  fs.mkdirSync(path.dirname(t), { recursive: true });
  fs.writeFileSync(t, content);
  console.log(`✔ ${path.relative(parent, t)}`);
}
fs.rmSync(file);
console.log("Commit le nouveau src/convex/api.ts dans le frontend et dans l'admin.");
