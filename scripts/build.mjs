// Builds the CDN / <script> files into dist/ and prints their size (raw and gzip).
// npm users import src/ directly (ES modules); their bundler minifies it.
import { build } from "esbuild";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { gzipSync } from "node:zlib";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");

const common = { bundle: true, minify: true, target: "es2020", legalComments: "none" };
const outputs = [
  { entryPoints: ["src/index.js"], format: "esm", outfile: "dist/coffee-loader.min.js" },
  { entryPoints: ["src/global.js"], format: "iife", outfile: "dist/coffee-loader.global.min.js" },
];

for (const o of outputs) {
  await build({ ...common, ...o });
  const bytes = readFileSync(o.outfile);
  console.log(`${o.outfile.padEnd(34)} ${(bytes.length / 1024).toFixed(1)} kB  (gzip ${(gzipSync(bytes).length / 1024).toFixed(1)} kB)`);
}
