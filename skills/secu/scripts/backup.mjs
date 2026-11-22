// Sauvegarde des données Convex de prod dans backups/<date>.zip (dossier ignoré par Git).
// Usage (dans <nom>-backend) : node backup.mjs [--dev]
// À ranger ensuite hors du PC (disque externe ou stockage chiffré) : une sauvegarde sur la même machine ne protège de rien.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

if (!fs.existsSync("convex")) { console.log("✖ À lancer à la racine du dépôt backend (dossier convex/ introuvable)."); process.exit(1); }
const prod = !process.argv.includes("--dev");
const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
const out = path.join("backups", `${prod ? "prod" : "dev"}-${stamp}.zip`);
fs.mkdirSync("backups", { recursive: true });

const gi = fs.existsSync(".gitignore") ? fs.readFileSync(".gitignore", "utf8") : "";
if (!/^backups\/?$/m.test(gi)) { console.log("✖ backups/ n'est pas dans .gitignore : ajoute-le avant de sauvegarder."); process.exit(1); }

const args = ["exec", "convex", "export", "--path", out, ...(prod ? ["--prod"] : [])];
console.log(`› pnpm ${args.join(" ")}`);
const r = spawnSync("pnpm", args, { stdio: "inherit", shell: process.platform === "win32" });
if (r.status !== 0 || !fs.existsSync(out)) { console.log("✖ Export échoué. Vérifie `pnpm exec convex export --help`."); process.exit(1); }
console.log(`✔ ${out} (${(fs.statSync(out).size / 1024).toFixed(0)} Ko). Copie-le hors de ce PC.`);
