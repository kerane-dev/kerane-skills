// Outils partagés par les scripts de la pipeline "lance".
// Node >= 20, aucune dépendance. Fonctionne sous Windows (PowerShell), macOS et Linux.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const SKILL_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const TEMPLATES = path.join(SKILL_DIR, "templates");
const isWin = process.platform === "win32";

const c = (code) => (s) => (process.stdout.isTTY ? `\x1b[${code}m${s}\x1b[0m` : s);
export const green = c(32), red = c(31), yellow = c(33), cyan = c(36), dim = c(2);

export const ok = (m) => console.log(green("✔ ") + m);
export const warn = (m) => console.log(yellow("⚠ ") + m);
export const fail = (m) => console.log(red("✖ ") + m);
export const info = (m) => console.log(cyan("› ") + m);
export const title = (m) => console.log("\n" + cyan(`━━ ${m} ━━`));

/** Lance une commande. Retourne { code, out }. */
export function run(cmd, args = [], opts = {}) {
  const r = spawnSync(cmd, args, {
    cwd: opts.cwd,
    stdio: opts.inherit ? "inherit" : "pipe",
    encoding: "utf8",
    shell: isWin, // nécessaire pour pnpm.cmd, gh.exe, etc. sous Windows
    env: { ...process.env, ...(opts.env || {}) },
  });
  return { code: r.status ?? 1, out: ((r.stdout || "") + (r.stderr || "")).trim() };
}

export const has = (cmd) => run(cmd, ["--version"]).code === 0;

/** Lit les arguments : positionnels + --flag / --cle=valeur */
export function parseArgs(argv = process.argv.slice(2)) {
  const flags = {}, pos = [];
  for (const a of argv) {
    if (a.startsWith("--")) {
      const [k, v] = a.slice(2).split("=");
      flags[k] = v ?? true;
    } else pos.push(a);
  }
  return { flags, pos };
}

export function projectDir(pos) {
  const dir = path.resolve(pos[0] || ".");
  if (!fs.existsSync(dir)) {
    fail(`Dossier introuvable : ${dir}`);
    process.exit(1);
  }
  return dir;
}

export const readJSON = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
export const writeJSON = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 2) + "\n");

/** État de la pipeline, stocké dans <projet>/.kerane/lance.json */
export function markDone(dir, step, data = {}) {
  const f = path.join(dir, ".kerane", "lance.json");
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const state = fs.existsSync(f) ? readJSON(f) : { steps: {} };
  state.steps[step] = { at: new Date().toISOString(), ...data };
  writeJSON(f, state);
}

/**
 * Copie un dossier de templates dans le projet SANS jamais écraser.
 * Si le fichier existe déjà, le template est posé à côté en "<nom>.kerane" pour fusion.
 */
export function copyTemplates(srcRoot, destRoot) {
  const created = [], toMerge = [], same = [];
  const walk = (rel) => {
    const src = path.join(srcRoot, rel);
    for (const e of fs.readdirSync(src, { withFileTypes: true })) {
      const r = path.join(rel, e.name);
      if (e.isDirectory()) { walk(r); continue; }
      const target = path.join(destRoot, r.replace(/\.tpl$/, ""));
      const content = fs.readFileSync(path.join(srcRoot, r));
      fs.mkdirSync(path.dirname(target), { recursive: true });
      if (!fs.existsSync(target)) { fs.writeFileSync(target, content); created.push(target); }
      else if (fs.readFileSync(target).equals(content)) same.push(target);
      else { fs.writeFileSync(target + ".kerane", content); toMerge.push(target); }
    }
  };
  walk("");
  return { created, toMerge, same };
}

export const rel = (dir, f) => path.relative(dir, f).split(path.sep).join("/");

/** Les 3 dépôts d'un projet : <parent>/<name>-backend, -frontend, -admin */
export function repos(parent) {
  const name = path.basename(parent);
  return {
    backend: path.join(parent, `${name}-backend`),
    frontend: path.join(parent, `${name}-frontend`),
    admin: path.join(parent, `${name}-admin`),
  };
}

/** Configuration du projet, stockée dans <parent>/.kerane/lance.json */
export function getConfig(parent) {
  const f = path.join(parent, ".kerane", "lance.json");
  return fs.existsSync(f) ? readJSON(f).config || {} : {};
}
export function setConfig(parent, config) {
  const f = path.join(parent, ".kerane", "lance.json");
  fs.mkdirSync(path.dirname(f), { recursive: true });
  const state = fs.existsSync(f) ? readJSON(f) : { steps: {} };
  state.config = { ...state.config, ...config };
  writeJSON(f, state);
}

/** Dossier parent du projet (créé si besoin pour l'étape 02, sinon doit exister). */
export function parentDir(pos, create = false) {
  if (!pos[0]) { fail("Donne le nom du projet ou le chemin du dossier parent."); process.exit(1); }
  const dir = path.resolve(pos[0]);
  if (create) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(dir)) { fail(`Dossier introuvable : ${dir}`); process.exit(1); }
  return dir;
}
