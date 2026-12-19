/**
 * import-real-media.mjs
 * Clears all mock/demo projects and imports real media files
 * into the portfolio, running them through the full processMedia pipeline.
 *
 * Usage: node scripts/import-real-media.mjs
 */

import { mkdir, copyFile, writeFile, rm } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createReadStream, createWriteStream } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const exec = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const dataDir = path.resolve(root, process.env.DATA_DIR || './data');
const originalsDir = path.join(dataDir, 'originals');
const mediaDir = path.join(dataDir, 'media');

const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
const FFPROBE = process.env.FFPROBE_PATH || 'ffprobe';

// ── Source files ──────────────────────────────────────────────────────────────
const SOURCE_DIR = 'C:\\Users\\FAIZAN\\Downloads\\drive-download-20261219T143934Z-1-001';

const FILES = [
  { file: '512.mp4',          title: 'Digital Signal',        category: 'Motion Graphics' },
  { file: 'asd.mp4',          title: 'Visual Study I',        category: 'Motion' },
  { file: 'asfa.mp4',         title: 'Visual Study II',       category: 'Motion' },
  { file: 'asfafa.mp4',       title: 'Visual Study III',      category: 'Motion' },
  { file: 'asfsaffa.mp4',     title: 'Visual Study IV',       category: 'Motion' },
  { file: 'Banner 1.mp4',     title: 'Banner One',            category: 'Digital Campaigns' },
  { file: 'BANNER FRESH.mp4', title: 'Fresh Banner',          category: 'Digital Campaigns' },
  { file: 'banner.gif',       title: 'Animated Banner',       category: 'Motion Graphics' },
  { file: 'banner.mp4',       title: 'Banner Film',           category: 'Video Editing' },
  { file: 'banner_1.mp4',     title: 'Banner Series',         category: 'Digital Campaigns' },
  { file: 'Comp 1.mp4',       title: 'Composition One',       category: 'Motion Graphics' },
  { file: 'Final Render.mp4', title: 'Final Render',          category: 'Motion Graphics' },
  { file: 'gif.gif',          title: 'Loop Study',            category: 'Motion' },
  { file: 'selearity.gif',    title: 'Selearity',             category: 'Brand Identity' },
  { file: 'sign.mp4',         title: 'Sign',                  category: 'Video Editing' },
  { file: 'signature.mp4',    title: 'Signature',             category: 'Brand Identity' },
  { file: 'slot bots.jpg',    title: 'Slot Bots',             category: 'Graphic Design' },
  { file: 'TUT.mp4',          title: 'TUT',                   category: 'Video Editing' },
  { file: 'Untitled-1.jpg',   title: 'Untitled',              category: 'Graphic Design' },
];

// First 3 are featured, rest go to archive
const FEATURED_COUNT = 3;

// ── Helpers ───────────────────────────────────────────────────────────────────

function url(id, name) {
  return `/api/media/${id}/${name}`;
}

async function processVideo(id, inputPath, directory) {
  const probe = await exec(FFPROBE, [
    '-v', 'error',
    '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height:stream_tags=rotate:stream_side_data=rotation',
    '-of', 'json',
    inputPath,
  ], { timeout: 30000 });

  const stream = JSON.parse(probe.stdout).streams[0];
  if (!stream?.width || !stream.height) throw new Error('No readable video stream');

  const rotation = Math.abs(Number(
    stream.side_data_list?.[0]?.rotation || stream.tags?.rotate || 0
  )) % 180;
  const width = rotation ? stream.height : stream.width;
  const height = rotation ? stream.width : stream.height;

  const variants = [];
  for (const size of [640, 1280]) {
    const filename = `${size}.mp4`;
    await exec(FFMPEG, [
      '-y', '-i', inputPath,
      '-map', '0:v:0', '-map', '0:a?',
      '-vf', `scale='min(${size},iw)':-2`,
      '-c:v', 'libx264', '-preset', 'fast', '-crf', '23',
      '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
      '-c:a', 'aac', '-b:a', '128k',
      path.join(directory, filename),
    ], { timeout: 1800000, maxBuffer: 8 * 1024 * 1024 });
    variants.push({ src: url(id, filename), width: Math.min(size, width), format: 'mp4' });
    if (width <= size) break;
  }

  await exec(FFMPEG, [
    '-y', '-i', inputPath,
    '-frames:v', '1',
    '-vf', "scale='min(640,iw)':-2",
    path.join(directory, 'poster.webp'),
  ], { timeout: 60000 });

  return {
    src: variants.at(-1).src,
    type: 'video',
    width,
    height,
    poster: url(id, 'poster.webp'),
    variants,
    animated: true,
  };
}

async function processImage(id, inputPath, directory) {
  const meta = await sharp(inputPath, { animated: true }).metadata();
  const animated = (meta.pages || 1) > 1;
  const width = meta.width;
  const height = meta.pageHeight || meta.height;

  if (animated) {
    const ext = path.extname(inputPath).slice(1).toLowerCase();
    const filename = `animated.${ext}`;
    await copyFile(inputPath, path.join(directory, filename));
    await sharp(inputPath)
      .resize({ width: 640, withoutEnlargement: true })
      .webp()
      .toFile(path.join(directory, 'poster.webp'));
    return {
      src: url(id, filename),
      type: 'image',
      width,
      height,
      poster: url(id, 'poster.webp'),
      variants: [],
      animated: true,
    };
  }

  // Static image — generate responsive variants
  const variants = [];
  const sizes = [480, 960, 1600].filter(v => v < width);
  sizes.push(Math.min(width, 2200));

  for (const size of sizes) {
    for (const format of ['webp', 'avif']) {
      const filename = `${size}.${format}`;
      await sharp(inputPath)
        .rotate()
        .resize({ width: size, withoutEnlargement: true })
        [format]({ quality: format === 'avif' ? 65 : 84 })
        .toFile(path.join(directory, filename));
      variants.push({ src: url(id, filename), width: size, format });
    }
  }

  const rotated = await sharp(inputPath).rotate().toBuffer({ resolveWithObject: true });

  return {
    src: variants.filter(v => v.format === 'webp').at(-1).src,
    type: 'image',
    width: rotated.info.width,
    height: rotated.info.height,
    poster: undefined,
    variants,
    animated: false,
  };
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function run() {
  console.log('▶ Clearing mock data and importing real media...\n');

  await mkdir(originalsDir, { recursive: true });
  await mkdir(mediaDir, { recursive: true });

  // Shuffle for random placement — featured = first FEATURED_COUNT after shuffle
  const shuffled = [...FILES].sort(() => Math.random() - 0.5);

  const projects = [];

  for (let i = 0; i < shuffled.length; i++) {
    const { file, title, category } = shuffled[i];
    const sourcePath = path.join(SOURCE_DIR, file);
    const ext = path.extname(file).slice(1).toLowerCase();
    const id = crypto.randomUUID();
    const originalName = `${id}.${ext}`;
    const originalDest = path.join(originalsDir, originalName);
    const directory = path.join(mediaDir, id);

    console.log(`[${i + 1}/${shuffled.length}] Processing: ${file}`);

    try {
      await mkdir(directory, { recursive: true });
      await copyFile(sourcePath, originalDest);

      let media;
      const isVideo = ['mp4', 'webm'].includes(ext);
      const isImage = ['jpg', 'jpeg', 'png', 'webp', 'avif', 'gif'].includes(ext);

      if (isVideo) {
        media = await processVideo(id, originalDest, directory);
      } else if (isImage) {
        media = await processImage(id, originalDest, directory);
      } else {
        console.warn(`  ✗ Unsupported format: ${ext}, skipping`);
        continue;
      }

      const project = {
        id,
        title,
        client: '',
        category,
        year: '2026',
        description: '',
        services: [],
        ...media,
        original: originalName,
        featured: i < FEATURED_COUNT,
        order: i,
        published: true,
        externalLink: '',
        demo: false,
        animated: media.animated,
      };

      projects.push(project);
      console.log(`  ✓ Done (${media.type}, ${media.width}×${media.height})`);
    } catch (err) {
      console.error(`  ✗ Failed: ${err.message}`);
      // Clean up partial artifacts
      await rm(directory, { recursive: true, force: true }).catch(() => {});
      await rm(originalDest, { force: true }).catch(() => {});
    }
  }

  // Write projects.json (atomic rename)
  const tempPath = path.join(dataDir, `projects-import-${Date.now()}.tmp`);
  await writeFile(tempPath, JSON.stringify(projects, null, 2));
  const { rename } = await import('node:fs/promises');
  await rename(tempPath, path.join(dataDir, 'projects.json'));

  console.log(`\n✅ Imported ${projects.length} real projects (${projects.filter(p => p.featured).length} featured)`);
  console.log('The dev server will pick up changes within 15 seconds.');
}

run().catch(err => {
  console.error('\n✗ Import failed:', err.message);
  process.exit(1);
});
