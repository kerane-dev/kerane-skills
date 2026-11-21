// 04 · Qualité : TypeScript strict, scripts package.json, Vitest + convex-test.
// Usage : node 04-quality.mjs <dossier-projet> [--no-install]
import fs from "node:fs";
import path from "node:path";
import { run, parseArgs, projectDir, readJSON, writeJSON, ok, warn, fail, info, title, markDone } from "./_lib.mjs";

title("04 Qualité");
const { pos, flags } = parseArgs();
const dir = projectDir(pos);
const pkgPath = path.join(dir, "package.json");
const pkg = readJSON(pkgPath);

// Scripts standards (on n'écrase pas un script déjà défini)
const scripts = {
  typecheck: "tsc --noEmit",
  test: "vitest run",
  "test:watch": "vitest",
  secu: "node scripts/secu.mjs",
  check: "pnpm typecheck && pnpm secu && pnpm test",
};
pkg.scripts ||= {};
for (const [k, v] of Object.entries(scripts)) {
  if (!pkg.scripts[k]) { pkg.scripts[k] = v; ok(`script ${k}`); }
  else if (pkg.scripts[k] !== v) warn(`script ${k} déjà défini, gardé : "${pkg.scripts[k]}"`);
}
writeJSON(pkgPath, pkg);

// TypeScript strict
const tsPath = path.join(dir, "tsconfig.json");
if (fs.existsSync(tsPath)) {
  const ts = fs.readFileSync(tsPath, "utf8");
  if (/"strict"\s*:\s*true/.test(ts)) ok("tsconfig strict: true");
  else warn('tsconfig.json : "strict": true absent. Claude doit l\'ajouter dans compilerOptions.');
  if (!/"noUncheckedIndexedAccess"\s*:\s*true/.test(ts)) info('Conseillé : "noUncheckedIndexedAccess": true');
} else warn("tsconfig.json introuvable");

// Vitest config pour convex-test
const vitestCfg = path.join(dir, "vitest.config.ts");
if (!fs.existsSync(vitestCfg)) {
  fs.writeFileSync(vitestCfg, `import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "edge-runtime",
    server: { deps: { inline: ["convex-test"] } },
  },
});
`);
  ok("vitest.config.ts");
}

if (!flags["no-install"]) {
  info("pnpm add -D vitest convex-test @edge-runtime/vm typescript");
  const r = run("pnpm", ["add", "-D", "vitest", "convex-test", "@edge-runtime/vm", "typescript"], { cwd: dir, inherit: true });
  r.code === 0 ? ok("dépendances de test installées") : fail("installation échouée, relance plus tard");
}
markDone(dir, "04-quality");
info(`Suivant : node 05-security.mjs ${pos[0] || "."}`);
