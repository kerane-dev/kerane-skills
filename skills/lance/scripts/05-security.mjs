// 05 · Sécurité dans les 3 dépôts : .gitignore des secrets, hook pre-commit
// (secu + 200 lignes [+ design]), premier audit.
// Usage : node 05-security.mjs <dossier-parent> [--no-install]
import fs from "node:fs";
import path from "node:path";
import { run, parseArgs, parentDir, repos, readJSON, writeJSON, ok, warn, info, title, markDone, rel } from "./_lib.mjs";

title("05 Sécurité");
const { pos, flags } = parseArgs();
const parent = parentDir(pos);
let issues = 0;

for (const [key, dir] of Object.entries(repos(parent))) {
  info(rel(parent, dir));
  const web = key !== "backend";

  // .gitignore
  const gi = path.join(dir, ".gitignore");
  let content = fs.existsSync(gi) ? fs.readFileSync(gi, "utf8") : "";
  const needed = ["node_modules", ".env", ".env.*", "!.env.example", ".env.local", "*.pem", "*.key", ".vercel", "*.kerane", "backups/"];
  const missing = needed.filter((l) => !content.split(/\r?\n/).includes(l));
  if (missing.length) {
    content += (content && !content.endsWith("\n") ? "\n" : "") + "\n# kerane\n" + missing.join("\n") + "\n";
    fs.writeFileSync(gi, content);
  }
  ok("  .gitignore sécurisé");

  // Hook pre-commit
  const pkgPath = path.join(dir, "package.json");
  const pkg = readJSON(pkgPath);
  const hook = ["node scripts/secu.mjs --staged", "node scripts/check-lines.mjs --staged", ...(web ? ["node scripts/check-design.mjs"] : [])].join(" && ");
  pkg["simple-git-hooks"] ||= { "pre-commit": hook };
  pkg.scripts ||= {};
  pkg.scripts.prepare ||= "simple-git-hooks";
  writeJSON(pkgPath, pkg);
  ok("  pre-commit : secu + 200 lignes" + (web ? " + design" : ""));
  if (!flags["no-install"]) run("pnpm", ["add", "-D", "simple-git-hooks"], { cwd: dir, inherit: true });

  // Audits
  for (const tool of ["secu.mjs", "check-lines.mjs"]) {
    const a = run("node", [path.join("scripts", tool)], { cwd: dir });
    const last = a.out.split("\n").pop();
    a.code === 0 ? ok(`  ${last}`) : (warn(`  ${last}`), issues++);
  }
}
markDone(parent, "05-security");
if (issues) warn("Des contrôles signalent des problèmes : corrige-les avant le premier commit (lance pnpm secu / pnpm lines dans le dépôt).");
info(`Suivant : node 06-git.mjs ${pos[0]}`);
