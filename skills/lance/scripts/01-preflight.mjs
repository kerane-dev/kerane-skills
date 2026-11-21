// 01 · Vérifie que la machine est prête avant de créer quoi que ce soit.
// Usage : node 01-preflight.mjs
import { run, has, ok, warn, fail, title, info } from "./_lib.mjs";

title("01 Préflight");
let blocking = 0;

const major = Number(process.versions.node.split(".")[0]);
if (major >= 20) ok(`Node ${process.versions.node}`);
else { fail(`Node ${process.versions.node} : il faut Node 20 ou plus`); blocking++; }

for (const [cmd, required, hint] of [
  ["pnpm", true, "npm i -g pnpm"],
  ["git", true, "https://git-scm.com"],
  ["gh", false, "winget install GitHub.cli"],
  ["vercel", false, "pnpm add -g vercel"],
]) {
  if (has(cmd)) ok(`${cmd} ${run(cmd, ["--version"]).out.split("\n")[0]}`);
  else if (required) { fail(`${cmd} absent (${hint})`); blocking++; }
  else warn(`${cmd} absent, étape optionnelle désactivée (${hint})`);
}

if (has("git")) {
  const name = run("git", ["config", "user.name"]).out;
  const email = run("git", ["config", "user.email"]).out;
  if (name && email) ok(`git identité : ${name} <${email}>`);
  else { fail("git user.name / user.email non configurés"); blocking++; }
}

if (has("gh")) {
  const s = run("gh", ["auth", "status"]);
  s.code === 0 ? ok("gh connecté") : warn("gh non connecté : gh auth login");
}

if (has("vercel")) {
  const s = run("vercel", ["whoami"]);
  s.code === 0 ? ok(`vercel connecté (${s.out.split("\n").pop()})`) : warn("vercel non connecté : vercel login");
}

const net = run("pnpm", ["view", "convex", "version"]);
net.code === 0 ? ok(`Registre npm joignable (convex ${net.out.split("\n").pop()})`) : warn("Registre npm injoignable : vérifie ta connexion");

if (blocking) { fail(`${blocking} problème(s) bloquant(s). Corrige-les avant de continuer.`); process.exit(1); }
info("Machine prête.");
