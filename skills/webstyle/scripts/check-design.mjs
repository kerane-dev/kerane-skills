#!/usr/bin/env node
// Vérifie les règles de design de Kerane dans src/. Zéro dépendance.
// Usage (racine du projet) : node check-design.mjs [dossier=src]
// Ignorer une ligne : commentaire  design-ok: <raison>
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] || "src");
if (!fs.existsSync(root)) { console.log(`✖ Dossier introuvable : ${root}`); process.exit(1); }

const RULES = [
  ["error", "lucide", /from\s+["']lucide-react["']/, "lucide-react interdit : utilise @phosphor-icons/react ou @heroicons/react"],
  ["error", "bold", /\bfont-(bold|semibold|extrabold|black)\b|font-weight:\s*(600|700|800|900|bold)/, "graisse interdite : tout est en 400, la hiérarchie vient de la taille et de l'espace"],
  ["error", "font", /\b(Inter|Roboto|Poppins|Montserrat|Arial|Open Sans|Lato)\b["'\s,]/, "police interdite : Geist, DM Sans ou Outfit uniquement"],
  ["warn", "gradient", /\b(from|via|to)-(purple|violet|indigo|fuchsia)-\d{2,3}\b/, "dégradé violet/indigo : signature AI slop"],
  ["warn", "glow", /shadow-(purple|violet|indigo|fuchsia|blue|cyan)-\d{2,3}|drop-shadow-\[0_0_/, "ombre colorée / glow"],
  ["warn", "glass", /backdrop-blur-(lg|xl|2xl|3xl)/, "glassmorphism marqué : à justifier"],
  ["warn", "bounce", /animate-bounce|cubic-bezier\(\s*0\.68,\s*-0\.55|type:\s*["']spring["'][^}]*bounce:\s*0\.[3-9]/, "easing rebond/élastique"],
  ["warn", "italic", /\bitalic\b(?!-0)/, "italique : à éviter (italique 0)"],
  ["warn", "emoji-icon", /[\u{1F300}-\u{1FAFF}\u{2728}]/u, "emoji dans l'interface : utilise une icône Phosphor/Heroicons"],
];

const found = [];
const walk = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { if (!["node_modules", ".tanstack", "dist"].includes(e.name)) walk(p); continue; }
    if (!/\.(tsx|jsx|ts|css)$/.test(e.name) || /routeTree\.gen/.test(e.name)) continue;
    fs.readFileSync(p, "utf8").split("\n").forEach((l, i) => {
      if (/design-ok/.test(l)) return;
      for (const [level, rule, re, msg] of RULES) if (re.test(l)) found.push({ level, rule, file: path.relative(process.cwd(), p), line: i + 1, msg });
    });
  }
};
walk(root);

const pkg = path.join(process.cwd(), "package.json");
if (fs.existsSync(pkg)) {
  const j = JSON.parse(fs.readFileSync(pkg, "utf8"));
  if ({ ...j.dependencies, ...j.devDependencies }["lucide-react"]) found.push({ level: "error", rule: "lucide", file: "package.json", line: 0, msg: "lucide-react installé : pnpm remove lucide-react" });
}
const cj = path.join(process.cwd(), "components.json");
if (fs.existsSync(cj) && /"iconLibrary"\s*:\s*"lucide"/.test(fs.readFileSync(cj, "utf8")))
  found.push({ level: "error", rule: "lucide", file: "components.json", line: 0, msg: 'iconLibrary "lucide" : passe à "phosphor"' });

for (const f of found) console.log(`${f.level === "error" ? "✖" : "⚠"} [${f.rule}] ${f.file}${f.line ? ":" + f.line : ""}  ${f.msg}`);
const errors = found.filter((f) => f.level === "error").length;
console.log(`\ndesign : ${errors} erreur(s), ${found.length - errors} avertissement(s).`);
process.exit(errors ? 1 : 0);
