// 04 · Qualité dans les 3 dépôts : scripts package.json, TypeScript strict, Vitest,
// contrôle des 200 lignes, audit sécurité, contrôle design (frontend et admin).
// Usage : node 04-quality.mjs <dossier-parent> [--no-install]
import fs from "node:fs";
import path from "node:path";
import { run, parseArgs, parentDir, repos, readJSON, writeJSON, SKILL_DIR, ok, warn, fail, info, title, markDone, rel } from "./_lib.mjs";

title("04 Qualité");
const { pos, flags } = parseArgs();
const parent = parentDir(pos);
const r = repos(parent);
const skills = path.resolve(SKILL_DIR, "..");
const tools = {
  "secu.mjs": path.join(skills, "secu", "scripts", "secu.mjs"),
  "check-lines.mjs": path.join(skills, "saas", "scripts", "check-lines.mjs"),
  "check-design.mjs": path.join(skills, "webstyle", "scripts", "check-design.mjs"),
};

for (const [key, dir] of Object.entries(r)) {
  info(rel(parent, dir));
  const web = key !== "backend";

  // Outils de contrôle copiés dans le dépôt (pour la CI et le hook)
  fs.mkdirSync(path.join(dir, "scripts"), { recursive: true });
  for (const [file, src] of Object.entries(tools)) {
    if (file === "check-design.mjs" && !web) continue;
    if (!fs.existsSync(src)) { fail(`  outil introuvable : ${src}`); process.exit(1); }
    fs.copyFileSync(src, path.join(dir, "scripts", file));
  }
  ok("  scripts/secu.mjs, check-lines.mjs" + (web ? ", check-design.mjs" : ""));

  // Scripts package.json
  const pkgPath = path.join(dir, "package.json");
  const pkg = readJSON(pkgPath);
  pkg.scripts ||= {};
  const wanted = {
    typecheck: "tsc --noEmit",
    test: "vitest run",
    "test:watch": "vitest",
    secu: "node scripts/secu.mjs",
    lines: "node scripts/check-lines.mjs",
    ...(web ? { design: "node scripts/check-design.mjs" } : {}),
    check: web ? "pnpm typecheck && pnpm lines && pnpm secu && pnpm design && pnpm test" : "pnpm typecheck && pnpm lines && pnpm secu && pnpm test",
  };
  for (const [k, v] of Object.entries(wanted)) {
    if (!pkg.scripts[k]) pkg.scripts[k] = v;
    else if (pkg.scripts[k] !== v) warn(`  script ${k} déjà défini, gardé`);
  }
  if (!web) pkg.scripts["sync-api"] ||= "node scripts/sync-api.mjs";
  writeJSON(pkgPath, pkg);
  ok("  scripts : " + Object.keys(wanted).join(", ") + (web ? "" : ", sync-api"));

  // TypeScript strict
  const ts = path.join(dir, "tsconfig.json");
  if (fs.existsSync(ts) && !/"strict"\s*:\s*true/.test(fs.readFileSync(ts, "utf8"))) warn('  tsconfig : ajoute "strict": true');

  // Vitest
  const vc = path.join(dir, "vitest.config.ts");
  if (!fs.existsSync(vc)) {
    fs.writeFileSync(vc, web
      ? `import { defineConfig } from "vitest/config";\n\nexport default defineConfig({ test: { environment: "node", include: ["src/**/*.test.ts"] } });\n`
      : `import { defineConfig } from "vitest/config";\n\nexport default defineConfig({\n  test: { environment: "edge-runtime", server: { deps: { inline: ["convex-test"] } } },\n});\n`);
    ok("  vitest.config.ts");
  }

  if (!flags["no-install"]) {
    const deps = web ? ["vitest", "typescript"] : ["vitest", "convex-test", "@edge-runtime/vm", "typescript"];
    run("pnpm", ["add", "-D", ...deps], { cwd: dir, inherit: true }).code === 0 ? ok("  dépendances de test") : warn("  installation à refaire");
  }
}
markDone(parent, "04-quality");
info(`Suivant : node 05-security.mjs ${pos[0]}`);
