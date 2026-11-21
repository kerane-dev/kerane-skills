// 06 · Git + GitHub : init, premier commit, dépôt privé optionnel.
// Usage : node 06-git.mjs <dossier-projet> [--github] [--public]
import fs from "node:fs";
import path from "node:path";
import { run, has, parseArgs, projectDir, ok, warn, fail, info, title, markDone } from "./_lib.mjs";

title("06 Git");
const { pos, flags } = parseArgs();
const dir = projectDir(pos);

if (!fs.existsSync(path.join(dir, ".git"))) {
  run("git", ["init", "-b", "main"], { cwd: dir });
  ok("git init (branche main)");
} else ok("dépôt git déjà initialisé");

const pending = [];
const scan = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (["node_modules", ".git"].includes(e.name)) continue;
    const p = path.join(d, e.name);
    e.isDirectory() ? scan(p) : e.name.endsWith(".kerane") && pending.push(path.relative(dir, p));
  }
};
scan(dir);
if (pending.length) {
  fail(`Fusions en attente : ${pending.join(", ")}. Fusionne puis supprime les .kerane avant le commit.`);
  process.exit(1);
}

run("git", ["add", "-A"], { cwd: dir });
const staged = run("git", ["diff", "--cached", "--name-only"], { cwd: dir }).out;
if (/(^|\/)\.env(\.|$)(?!example)/m.test(staged)) {
  fail("Un fichier .env est sur le point d'être commité. Arrêt.");
  process.exit(1);
}
if (staged) {
  const c = run("git", ["commit", "-m", "chore: initialise le projet (lance)"], { cwd: dir, inherit: true });
  c.code === 0 ? ok("premier commit") : fail("commit refusé (voir le hook secu ci-dessus)");
  if (c.code !== 0) process.exit(1);
} else ok("rien à commiter");

if (flags.github) {
  if (!has("gh")) { warn("gh absent : dépôt GitHub non créé"); }
  else if (run("git", ["remote", "get-url", "origin"], { cwd: dir }).code === 0) ok("remote origin déjà configuré");
  else {
    const vis = flags.public ? "--public" : "--private";
    const r = run("gh", ["repo", "create", path.basename(dir), vis, "--source", ".", "--push"], { cwd: dir, inherit: true });
    r.code === 0 ? ok(`dépôt GitHub ${vis.slice(2)} créé et poussé`) : fail("création GitHub échouée");
  }
}
markDone(dir, "06-git", { github: !!flags.github });
info(`Suivant : node 07-vercel.mjs ${pos[0] || "."}`);
