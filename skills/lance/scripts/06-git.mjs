// 06 · Git + GitHub pour les 3 dépôts : init, premier commit, dépôts GitHub TOUJOURS privés.
// Usage : node 06-git.mjs <dossier-parent> [--no-github]
import fs from "node:fs";
import path from "node:path";
import { run, has, parseArgs, parentDir, repos, ok, warn, fail, info, title, markDone, rel } from "./_lib.mjs";

title("06 Git");
const { pos, flags } = parseArgs();
const parent = parentDir(pos);

const pendingMerges = (dir) => {
  const out = [];
  const scan = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (["node_modules", ".git"].includes(e.name)) continue;
      const p = path.join(d, e.name);
      e.isDirectory() ? scan(p) : e.name.endsWith(".kerane") && out.push(path.relative(dir, p));
    }
  };
  scan(dir);
  return out;
};

const all = Object.values(repos(parent));
const blocked = all.flatMap((d) => pendingMerges(d).map((f) => `${path.basename(d)}/${f}`));
if (blocked.length) { fail(`Fusions en attente : ${blocked.join(", ")}`); process.exit(1); }

for (const dir of all) {
  const label = rel(parent, dir);
  info(label);
  if (!fs.existsSync(path.join(dir, ".git"))) { run("git", ["init", "-b", "main"], { cwd: dir }); ok("  git init (main)"); }

  run("git", ["add", "-A"], { cwd: dir });
  const staged = run("git", ["diff", "--cached", "--name-only"], { cwd: dir }).out;
  if (/(^|\/)\.env(\.(?!example)[^/]*)?$/m.test(staged)) { fail("  un fichier .env allait être commité : arrêt"); process.exit(1); }
  if (staged) {
    const c = run("git", ["commit", "-m", "chore: initialize project"], { cwd: dir, inherit: true });
    if (c.code !== 0) { fail("  commit refusé (voir les contrôles ci-dessus)"); process.exit(1); }
    ok("  premier commit");
  } else ok("  rien à commiter");

  if (flags["no-github"]) continue;
  if (!has("gh")) { warn("  gh absent : dépôt GitHub non créé"); continue; }
  if (run("git", ["remote", "get-url", "origin"], { cwd: dir }).code === 0) { ok("  remote origin déjà configuré"); continue; }
  const g = run("gh", ["repo", "create", path.basename(dir), "--private", "--source", ".", "--push"], { cwd: dir, inherit: true });
  g.code === 0 ? ok("  dépôt GitHub privé créé et poussé") : fail("  création GitHub échouée");
}
markDone(parent, "06-git", { github: !flags["no-github"] });
info(`Suivant : node 07-deploy.mjs ${pos[0]}`);
