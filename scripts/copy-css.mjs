// Concatenates the package's CSS sources into a single dist/pwa-safezone.css
// so consumers can do: import "pwa-safezone/css";
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const srcDir = join(root, "src", "css");
const outFile = join(root, "dist", "pwa-safezone.css");

if (!existsSync(srcDir)) {
  console.error(`[pwa-safezone] no src/css directory found at ${srcDir}`);
  process.exit(1);
}

const files = (await readdir(srcDir))
  .filter((f) => f.endsWith(".css"))
  .sort(); // deterministic order

const banner = `/*! pwa-safezone — concatenated css layer
 * Files: ${files.join(", ")}
 */\n`;

const parts = await Promise.all(
  files.map(async (f) => {
    const body = await readFile(join(srcDir, f), "utf8");
    return `/* ── ${f} ────────────────────────────────────────────── */\n${body.trim()}\n`;
  })
);

await mkdir(dirname(outFile), { recursive: true });
await writeFile(outFile, banner + parts.join("\n"), "utf8");

console.log(`[pwa-safezone] wrote ${outFile} (${files.length} file${files.length === 1 ? "" : "s"})`);
