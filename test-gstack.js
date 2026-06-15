import os from "os";
import fs from "fs";
import path from "path";

const checks = [];

function check(label, fn) {
  try {
    const result = fn();
    checks.push({ ok: true, label, result });
  } catch (err) {
    checks.push({ ok: false, label, result: err.message });
  }
}

// Runtime
check("Runtime", () => {
  const isBun = typeof Bun !== "undefined";
  return isBun ? `Bun ${Bun.version}` : `Node.js ${process.version}`;
});

check("Platform", () => `${os.type()} ${os.release()} (${os.arch()})`);
check("Hostname", () => os.hostname());
check("Uptime", () => `${Math.floor(os.uptime() / 3600)}h ${Math.floor((os.uptime() % 3600) / 60)}m`);
check("Free memory", () => `${Math.round(os.freemem() / 1024 / 1024)} MB / ${Math.round(os.totalmem() / 1024 / 1024)} MB`);
check("Working dir", () => process.cwd());

// Workspace files
const root = path.resolve(import.meta.dirname ?? process.cwd());
for (const f of ["AGENTS.md", "SOUL.md", "skills/gstack/CLAUDE.md", "skills/gstack/package.json"]) {
  check(`File: ${f}`, () => {
    const full = path.join(root, f);
    if (!fs.existsSync(full)) throw new Error("missing");
    return `${Math.round(fs.statSync(full).size / 1024)} KB`;
  });
}

// Browse binary
check("Browse binary", () => {
  const bin = path.join(root, "skills/gstack/browse/dist/browse");
  if (!fs.existsSync(bin)) return "not built (run: bun run build)";
  return "present";
});

// Print results
const width = Math.max(...checks.map((c) => c.label.length)) + 2;
console.log("\n=== gstack workspace health check ===");
console.log(`Timestamp: ${new Date().toISOString()}\n`);
for (const { ok, label, result } of checks) {
  const status = ok ? "OK " : "ERR";
  console.log(`  [${status}]  ${label.padEnd(width)} ${result}`);
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} checks passed`);
if (failed.length) {
  console.log("Failed:", failed.map((c) => c.label).join(", "));
  process.exit(1);
}
