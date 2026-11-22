#!/usr/bin/env node
// Règle de Kerane : aucun fichier de code ne dépasse 200 lignes.
// Usage : node check-lines.mjs [--staged] [--max=200]
// Fichiers générés exclus : convex/_generated, routeTree.gen.ts, src/convex/api.ts.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const max = Number(args.find((a) => a.startsWith("--max="))?.split("=")[1] ?? 200);
const CODE = /\.(ts|tsx|js|jsx|mjs|cjs|css)$/;
const SKIP = /(^|\/)(node_modules|\.git|dist|\.output|\.vercel|\.tanstack|\.nitro|coverage|_generated)(\/|$)|routeTree\.gen\.ts$|^src\/convex\/api\.ts$|\.d\.ts$/;

const git = (...a) => {
  const r = spawnSync("git", a, { encoding: "utf8" });
  return r.status === 0 ? r.stdout.split(/\r?\n/).filter(Boolean) : null;
};

let files = args.includes("--staged") ? git("diff", "--cached", "--name-only", "--diff-filter=ACM") : git("ls-files", "-co", "--exclude-standard");
if (!files) {
  files = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d || ".", { withFileTypes: true })) {
      const r = d ? `${d}/${e.name}` : e.name;
      if (SKIP.test(r)) continue;
      e.isDirectory() ? walk(r) : files.push(r);
    }
  };
  walk("");
}

const tooLong = files
  .map((f) => f.split(path.sep).join("/"))
  .filter((f) => CODE.test(f) && !SKIP.test(f) && fs.existsSync(f))
  .map((f) => ({ f, n: fs.readFileSync(f, "utf8").split("\n").length }))
  .filter(({ n }) => n > max)
  .sort((a, b) => b.n - a.n);

for (const { f, n } of tooLong) console.log(`✖ [lines] ${f}  ${n} lignes (max ${max}) : découpe en plusieurs fichiers`);
console.log(`\nlines : ${tooLong.length} fichier(s) au-dessus de ${max} lignes.`);
process.exit(tooLong.length ? 1 : 0);
