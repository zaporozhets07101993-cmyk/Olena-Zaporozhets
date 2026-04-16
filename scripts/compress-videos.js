/**
 * Video compression script.
 *
 * Reads videos from `public/video/` and writes optimized H.264/MP4 versions
 * to `public/video-compressed/`. Originals are NEVER modified.
 *
 * Uses @ffmpeg-installer/ffmpeg so no system ffmpeg is required.
 *
 * Usage:
 *   node scripts/compress-videos.js
 *   node scripts/compress-videos.js --crf 24            # higher quality
 *   node scripts/compress-videos.js --crf 30 --no-audio # smaller, no sound
 *   node scripts/compress-videos.js --src public/video --out public/video-compressed
 */

import { spawn } from 'node:child_process';
import { mkdir, readdir, stat } from 'node:fs/promises';
import { extname, join, parse, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const projectRoot = join(__dirname, '..');

// --- CLI args ---------------------------------------------------------------
const argv = process.argv.slice(2);
const getArg = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i !== -1 && argv[i + 1] ? argv[i + 1] : fallback;
};
const hasFlag = (name) => argv.includes(`--${name}`);

const SRC_DIR = join(projectRoot, getArg('src', 'public/video'));
const OUT_DIR = join(projectRoot, getArg('out', 'public/video-compressed'));
const CRF = Number(getArg('crf', 26)); // 0 = lossless, 18 ≈ visually lossless, 23 = default, 26-28 = great for web
const PRESET = getArg('preset', 'slow'); // ultrafast..placebo — slower = better compression
const AUDIO_BITRATE = getArg('audio-bitrate', '128k');
const STRIP_AUDIO = hasFlag('no-audio');

const SUPPORTED = new Set(['.mp4', '.mov', '.webm', '.mkv', '.avi', '.m4v']);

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

function compress(input, output) {
  return new Promise((resolve, reject) => {
    const args = [
      '-i', input,
      '-c:v', 'libx264',
      '-preset', PRESET,
      '-crf', String(CRF),
      '-pix_fmt', 'yuv420p', // browser/Safari compatibility
      '-movflags', '+faststart', // moov atom at the start → instant streaming
    ];

    if (STRIP_AUDIO) {
      args.push('-an');
    } else {
      args.push('-c:a', 'aac', '-b:a', AUDIO_BITRATE);
    }

    args.push('-y', output);

    const proc = spawn(ffmpegInstaller.path, args, {
      stdio: ['ignore', 'ignore', 'pipe'],
    });

    let stderr = '';
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    proc.on('error', reject);
    proc.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}\n${stderr.slice(-800)}`));
    });
  });
}

// --- main -------------------------------------------------------------------
async function main() {
  console.log(`\nCompressing videos`);
  console.log(`  src:    ${relative(projectRoot, SRC_DIR)}`);
  console.log(`  out:    ${relative(projectRoot, OUT_DIR)}`);
  console.log(`  crf:    ${CRF}`);
  console.log(`  preset: ${PRESET}`);
  console.log(`  audio:  ${STRIP_AUDIO ? 'stripped' : `aac ${AUDIO_BITRATE}`}\n`);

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
    const outPath = join(OUT_DIR, dir, `${name}.mp4`);
    await mkdir(join(OUT_DIR, dir), { recursive: true });

    const inStat = await stat(file);
    process.stdout.write(`  ${rel.padEnd(50)} ${formatBytes(inStat.size).padStart(10)} -> encoding...`);

    try {
      const start = Date.now();
      await compress(file, outPath);
      const outStat = await stat(outPath);
      const elapsed = ((Date.now() - start) / 1000).toFixed(1);

      totalIn += inStat.size;
      totalOut += outStat.size;
      processed++;

      const saved = (1 - outStat.size / inStat.size) * 100;
      process.stdout.write(
        `\r  ${rel.padEnd(50)} ${formatBytes(inStat.size).padStart(10)} -> ${formatBytes(outStat.size).padStart(10)}  (-${saved.toFixed(0)}%, ${elapsed}s)\n`,
      );
    } catch (err) {
      process.stdout.write(`\r  FAILED: ${rel} — ${err.message}\n`);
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
