#!/usr/bin/env node
/**
 * Download the approved Solar System Scope 2K texture set.
 * Requires Node.js 20.19+ in the 20.x line or 22.12+ in later major lines (Vite 7). Run: npm run assets:download
 * Use --force to replace existing files and --dry-run to preview downloads.
 */
import { mkdir, readFile, writeFile, stat, unlink } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUTPUT = path.join(ROOT, "public", "assets", "textures");
const BASE = "https://ssi.solarsystemscope.com/textures/download/";
const force = process.argv.includes("--force");
const dryRun = process.argv.includes("--dry-run");

const assets = [
  "2k_sun.jpg",
  "2k_mercury.jpg",
  "2k_venus_surface.jpg",
  "2k_venus_atmosphere.jpg",
  "2k_earth_daymap.jpg",
  "2k_earth_nightmap.jpg",
  "2k_earth_clouds.jpg",
  "2k_earth_normal_map.tif",
  "2k_earth_specular_map.tif",
  "2k_mars.jpg",
  "2k_jupiter.jpg",
  "2k_saturn.jpg",
  "2k_saturn_ring_alpha.png",
  "2k_uranus.jpg",
  "2k_neptune.jpg",
  "2k_moon.jpg",
  "2k_stars_milky_way.jpg"
];

const signatures = {
  jpg: (b) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  png: (b) => b.length > 8 && b.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])),
  tif: (b) => b.length > 4 && ((b[0] === 0x49 && b[1] === 0x49 && b[2] === 0x2a && b[3] === 0) || (b[0] === 0x4d && b[1] === 0x4d && b[2] === 0 && b[3] === 0x2a))
};

async function download(file) {
  const destination = path.join(OUTPUT, file);
  try {
    const existing = await stat(destination);
    if (existing.size > 0 && !force) {
      const existingBytes = await readFile(destination);
      const extension = path.extname(file).slice(1).toLowerCase();
      const validator = signatures[extension];
      if (validator && validator(existingBytes)) {
        console.log("SKIP (verified existing file):", file);
        return { file, status: "skipped", bytes: existing.size };
      }
      console.warn("Existing file is invalid; downloading again:", file);
      await unlink(destination);
    }
  } catch {}
  if (dryRun) {
    console.log("WOULD DOWNLOAD:", BASE + file);
    return { file, status: "dry-run", bytes: 0 };
  }

  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(BASE + encodeURIComponent(file), {
        headers: { "User-Agent": "NIZAAM-E-SHAMSI-Asset-Downloader/1.0" },
        signal: AbortSignal.timeout(45000)
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.startsWith("image/") && !contentType.includes("octet-stream")) {
        throw new Error(`Unexpected content type: ${contentType}`);
      }
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length < 1024) throw new Error("File is unexpectedly small.");
      const extension = path.extname(file).slice(1).toLowerCase();
      const validator = signatures[extension];
      if (!validator || !validator(bytes)) throw new Error("File signature does not match its extension.");
      await mkdir(OUTPUT, { recursive: true });
      await writeFile(destination, bytes);
      console.log("DOWNLOADED:", file, `(${(bytes.length / 1024).toFixed(1)} KB)`);
      return { file, status: "downloaded", bytes: bytes.length };
    } catch (error) {
      lastError = error;
      console.warn(`Attempt ${attempt}/3 failed for ${file}:`, error.message);
      await new Promise((resolve) => setTimeout(resolve, attempt * 1200));
    }
  }
  return { file, status: "failed", error: lastError?.message || "Unknown error" };
}

console.log("NIZAAM-E-SHAMSI — free texture asset download");
console.log("Source: Solar System Scope, CC BY 4.0. Attribution is required.");
console.log("Destination:", OUTPUT);
const results = [];
for (const file of assets) results.push(await download(file));

const downloaded = results.filter((r) => r.status === "downloaded").length;
const skipped = results.filter((r) => r.status === "skipped").length;
const failed = results.filter((r) => r.status === "failed");
console.log(`\nSummary: ${downloaded} downloaded, ${skipped} already present, ${failed.length} failed.`);
if (failed.length) {
  console.error("Failed assets:", failed.map((r) => `${r.file}: ${r.error}`).join("\n"));
  process.exitCode = 1;
}
