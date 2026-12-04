// Guards the published package: version 1.0.2 went to npm without src/index.js, so imports failed.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url)));

test("every file named in package.json exists", () => {
  const targets = [pkg.main, pkg.types, pkg.unpkg, ...Object.values(pkg.exports).flatMap((e) => (typeof e === "string" ? [e] : Object.values(e)))];
  for (const f of targets.filter((f) => !f.includes("*"))) assert.ok(existsSync(new URL(`../${f}`, import.meta.url)), `missing ${f}`);
});

test("the npm tarball contains the code, the types and the builds", () => {
  const out = execSync("npm pack --dry-run --json", { cwd: new URL("..", import.meta.url), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const files = JSON.parse(out)[0].files.map((f) => f.path);
  for (const f of ["src/index.js", "src/react.js", "src/vue.js", "types/index.d.ts", "dist/coffee-loader.min.js", "dist/coffee-loader.global.min.js", "README.md", "LICENSE"])
    assert.ok(files.includes(f), `${f} not in the package`);
  assert.ok(!files.some((f) => f.startsWith("test/") || f.startsWith("node_modules/")), "no tests or node_modules in the package");
});
