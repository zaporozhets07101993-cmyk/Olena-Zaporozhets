/**
 * Image compression script.
 *
 * Reads images from `public/images/` and writes optimized WebP versions
 * to `public/images-webp/`. Originals are NEVER modified.
 *
 * Usage:
 *   node scripts/compress-images.js
 *   node scripts/compress-images.js --quality 85
 *   node scripts/compress-images.js --src public/images --out public/images-webp
 */

import { mkdir, readdir, stat } from 'node:fs/promises';
import { extname, join, parse, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const projectRoot = join(__dirname, '..');

// --- CLI args ---------------------------------------------------------------
const args = process.argv.slice(2);
const getArg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
};

const SRC_DIR = join(projectRoot, getArg('src', 'public/images'));
const OUT_DIR = join(projectRoot, getArg('out', 'public/images-webp'));
const QUALITY = Number(getArg('quality', 82));
const EFFORT = Number(getArg('effort', 6)); // 0..6, higher = slower but better compression

const SUPPORTED = new Set(['.png', '.jpg', '.jpeg', '.webp', '.tiff', '.avif']);

// --- helpers ----------------------------------------------------------------
const formatBytes = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
};

async function* walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

// --- main -------------------------------------------------------------------
async function main() {
  console.log(`\nCompressing images`);
  console.log(`  src:     ${relative(projectRoot, SRC_DIR)}`);
  console.log(`  out:     ${relative(projectRoot, OUT_DIR)}`);
  console.log(`  quality: ${QUALITY}`);
  console.log(`  effort:  ${EFFORT}\n`);

  await mkdir(OUT_DIR, { recursive: true });

  let processed = 0;
  let skipped = 0;
  let totalIn = 0;
  let totalOut = 0;

  for await (const file of walk(SRC_DIR)) {
    const ext = extname(file).toLowerCase();
    if (!SUPPORTED.has(ext)) {
      skipped++;
      continue;
    }

    const rel = relative(SRC_DIR, file);
    const { dir, name } = parse(rel);
    const outPath = join(OUT_DIR, dir, `${name}.webp`);
    await mkdir(join(OUT_DIR, dir), { recursive: true });

    try {
      const inStat = await stat(file);
      await sharp(file)
        .webp({ quality: QUALITY, effort: EFFORT })
        .toFile(outPath);
      const outStat = await stat(outPath);

      totalIn += inStat.size;
      totalOut += outStat.size;
      processed++;

      const saved = (1 - outStat.size / inStat.size) * 100;
      console.log(
        `  ${rel.padEnd(60)} ${formatBytes(inStat.size).padStart(10)} -> ${formatBytes(outStat.size).padStart(10)}  (-${saved.toFixed(0)}%)`,
      );
    } catch (err) {
      console.error(`  FAILED: ${rel} — ${err.message}`);
    }
  }

  console.log(`\nDone.`);
  console.log(`  processed: ${processed}`);
  console.log(`  skipped:   ${skipped}`);
  console.log(
    `  total:     ${formatBytes(totalIn)} -> ${formatBytes(totalOut)}  (saved ${formatBytes(totalIn - totalOut)}, -${totalIn ? ((1 - totalOut / totalIn) * 100).toFixed(1) : 0}%)\n`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
