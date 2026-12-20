import assert from "node:assert/strict";
import { readdir, readFile, stat } from "node:fs/promises";
import { resolve, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const textureManifest = JSON.parse(
  await readFile(resolve(root, "ASSET-MANIFEST.json"), "utf8"),
);
const missionManifest = JSON.parse(
  await readFile(resolve(root, "MISSION-ASSET-MANIFEST.json"), "utf8"),
);

async function assertExactPath(path) {
  const parts = relative(root, path).split(sep).filter(Boolean);
  let current = root;
  for (const part of parts) {
    const entries = await readdir(current);
    assert.ok(entries.includes(part), `Path casing does not match disk: ${relative(root, path)}`);
    current = resolve(current, part);
  }
}

function imageDimensions(bytes, extension) {
  if (extension === ".png") {
    assert.deepEqual([...bytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
  }
  if (extension === ".jpg" || extension === ".jpeg") {
    assert.equal(bytes[0], 0xff, "JPEG SOI marker");
    assert.equal(bytes[1], 0xd8, "JPEG SOI marker");
    let offset = 2;
    while (offset + 4 < bytes.length) {
      if (bytes[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = bytes[offset + 1];
      offset += 2;
      if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) continue;
      const length = bytes.readUInt16BE(offset);
      if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
        return { height: bytes.readUInt16BE(offset + 3), width: bytes.readUInt16BE(offset + 5) };
      }
      offset += length;
    }
    throw new Error("JPEG has no supported start-of-frame segment");
  }
  if (extension === ".tif" || extension === ".tiff") {
    const littleEndian = bytes.toString("ascii", 0, 2) === "II";
    assert.ok(littleEndian || bytes.toString("ascii", 0, 2) === "MM", "TIFF byte order marker");
    assert.equal(bytes.readUInt16LE(2), 42, "TIFF magic number");
    const read16 = (offset) => littleEndian ? bytes.readUInt16LE(offset) : bytes.readUInt16BE(offset);
    const read32 = (offset) => littleEndian ? bytes.readUInt32LE(offset) : bytes.readUInt32BE(offset);
    const directory = read32(4);
    const count = read16(directory);
    const tags = new Map();
    for (let index = 0; index < count; index += 1) {
      const entry = directory + 2 + index * 12;
      const tag = read16(entry);
      if (tag !== 256 && tag !== 257) continue;
      const type = read16(entry + 2);
      const value = type === 3 ? read16(entry + 8) : read32(entry + 8);
      tags.set(tag, value);
    }
    return { width: tags.get(256), height: tags.get(257) };
  }
  throw new Error(`Unsupported image format: ${extension}`);
}

async function checkTexture(file) {
  const assetPath = resolve(root, "public", "assets", "textures", file);
  await assertExactPath(assetPath);
  const bytes = await readFile(assetPath);
  assert.ok(bytes.length > 32, `${file} is not empty`);
  const dimensions = imageDimensions(bytes, file.slice(file.lastIndexOf(".")).toLowerCase());
  assert.ok(dimensions.width > 0 && dimensions.height > 0, `${file} has valid dimensions`);
  return `${file} ${dimensions.width}x${dimensions.height}`;
}

const textureResults = [];
for (const asset of textureManifest.assets) {
  textureResults.push(await checkTexture(asset.file));
}

for (const size of ["512", "1k"]) {
  textureResults.push(await checkTexture(`${size}_moon.jpg`));
}
const archiveManifest = JSON.parse(await readFile(resolve(root, "ARCHIVE-ASSET-MANIFEST.json"), "utf8"));
for (const photo of archiveManifest.photos) {
  for (const path of [photo.thumb, photo.enlargement]) {
    const file = resolve(root, path);
    await assertExactPath(file);
    const bytes = await readFile(file);
    const dimensions = imageDimensions(bytes, ".jpg");
    assert.ok(dimensions.width > 0 && dimensions.height > 0, photo.id);
  }
  assert.ok(photo.source.startsWith("https://eol.jsc.nasa.gov/"));
}

const missionResults = [];
for (const asset of missionManifest.assets) {
  if (!asset.localPath || !["downloaded_unverified", "verified_local", "committed"].includes(asset.status)) continue;
  const assetPath = resolve(root, asset.localPath);
  await assertExactPath(assetPath);
  const bytes = await readFile(assetPath);
  const fileStats = await stat(assetPath);
  assert.equal(bytes.toString("ascii", 0, 4), "glTF", `${asset.id} GLB magic`);
  assert.equal(bytes.readUInt32LE(4), 2, `${asset.id} GLB version`);
  assert.equal(bytes.readUInt32LE(8), bytes.length, `${asset.id} GLB declared length`);
  if (asset.fileSizeBytes) assert.equal(fileStats.size, asset.fileSizeBytes, `${asset.id} manifest size`);
  missionResults.push(`${asset.id} ${fileStats.size} bytes`);
}

const sourceRoots = ["src/scene", "src/missions"];
const sourceFiles = [];
async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if (/\.(tsx?|jsx?)$/.test(entry.name)) sourceFiles.push(path);
  }
}
for (const sourceRoot of sourceRoots) await walk(resolve(root, sourceRoot));
const literalAssetReferences = new Set();
for (const sourceFile of sourceFiles) {
  const source = await readFile(sourceFile, "utf8");
  for (const match of source.matchAll(/\/assets\/(?:textures|spacecraft|rockets|rovers|stations|observatories)\/([^\s"'`]+\.(?:jpg|jpeg|png|tif|tiff|glb))/gi)) {
    literalAssetReferences.add(match[0].replace(/^\//, ""));
  }
}
const missingReferences = [];
for (const asset of literalAssetReferences) {
  try {
    const assetPath = resolve(root, "public", asset);
    await assertExactPath(assetPath);
    await stat(assetPath);
  } catch {
    missingReferences.push(asset);
  }
}
assert.deepEqual(missingReferences, [], "literal source asset references exist with matching case");

console.log(`Asset checks passed: ${textureResults.length} manifested texture files; ${missionResults.length} downloaded GLBs; ${literalAssetReferences.size} literal source references.`);
console.log(`Textures: ${textureResults.join("; ")}`);
console.log(`Models: ${missionResults.join("; ")}`);
