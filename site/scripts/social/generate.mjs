// Renders Instagram posts (PNGs + captions) from the post files in scripts/social/posts/.
//
//   npm run social                     → every post
//   npm run social -- --only=2026-11   → posts whose date starts with 2026-11
//   npm run social -- --only=<folder>  → one post, by its output folder name
//
// Output: social-out/<date>_<type>_<slug>/01.png… + caption.txt, plus social-out/schedule.md (always lists every post)

import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { page as buildPage, SIZES } from './templates.mjs';
import { loadPosts, slidesFor, captionText, problems, POSTS_DIR, REEL_BEATS } from './posts.mjs';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const arg = (name, fallback) => process.argv.find(a => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=') ?? fallback;
const DIR = arg('posts', POSTS_DIR);
const OUT = arg('out', 'social-out');
const ONLY = arg('only', '');

const nm = (pkg, file) => pathToFileURL(path.join(ROOT, 'node_modules', pkg, 'files', file)).href;
const fonts = {
  bri: nm('@fontsource/bricolage-grotesque', 'bricolage-grotesque-latin-800-normal.woff2'),
  news: nm('@fontsource/newsreader', 'newsreader-latin-400-normal.woff2'),
  newsItalic: nm('@fontsource/newsreader', 'newsreader-latin-400-italic.woff2'),
  mono: nm('@fontsource/space-mono', 'space-mono-latin-400-normal.woff2'),
  monoBold: nm('@fontsource/space-mono', 'space-mono-latin-700-normal.woff2'),
};
const local = file => pathToFileURL(path.resolve(DIR, file)).href;

const all = await loadPosts(DIR);
const posts = all.filter(p => !ONLY || p.date.startsWith(ONLY) || p.folder === ONLY || p.file === ONLY);
if (!posts.length) throw new Error(`No posts match --only=${ONLY}`);
await fs.mkdir(OUT, { recursive: true });

const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1350 } });

for (const p of posts) {
  const slides = slidesFor(p, local);
  const dir = path.join(OUT, p.folder);
  await fs.mkdir(dir, { recursive: true });
  // Drop slides left over from an older, longer version of the post.
  for (const f of await fs.readdir(dir)) if (/^(\d+|story|reel-\d+)\.png$/.test(f)) await fs.rm(path.join(dir, f));
  for (const [i, [kind, data, name]] of slides.entries()) {
    const file = path.join(dir, `_slide.html`);
    const [w, h] = SIZES[kind] ?? [1080, 1350];
    await tab.setViewportSize({ width: w, height: h });
    await fs.writeFile(file, buildPage(kind, data, fonts));
    await tab.goto(pathToFileURL(path.resolve(file)).href, { waitUntil: 'networkidle' });
    await tab.evaluate(async () => { await document.fonts.ready; window.__fit(); });
    await tab.screenshot({ path: path.join(dir, `${name ?? String(i + 1).padStart(2, '0')}.png`) });
    await fs.rm(file);
  }
  if (p.type === 'daily') await makeReel(dir);
  if (p.caption) await fs.writeFile(path.join(dir, 'caption.txt'), `${captionText(p)}\n`);
  console.log(`✓ ${p.folder} (${slides.length} slide${slides.length > 1 ? 's' : ''})`);
  for (const issue of problems(p)) console.log(`  ⚠ ${issue}`);
}

// Stitches reel-1.png… into a silent reel.mp4 with hard cuts. Add music in Instagram, never an AI voice.
async function makeReel(dir) {
  const list = REEL_BEATS.map(([, secs], i) => `file 'reel-${i + 1}.png'\nduration ${secs}`).join('\n') + `\nfile 'reel-${REEL_BEATS.length}.png'\n`;
  await fs.writeFile(path.join(dir, '_reel.txt'), list);
  try {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', '_reel.txt', '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-movflags', '+faststart', 'reel.mp4'], { cwd: dir });
  } catch (err) {
    console.log(`  ⚠ reel.mp4 skipped (${err.code === 'ENOENT' ? 'ffmpeg not installed' : err.message.split('\n')[0]}). The reel-*.png frames are still there.`);
  }
  await fs.rm(path.join(dir, '_reel.txt'));
}

const schedule = ['# Instagram schedule', '', '| Date | Time | Type | Post | Folder |', '|---|---|---|---|---|',
  ...all.map(p => `| ${p.date} (${p.day}) | ${p.time} | ${p.type} | ${p.label} | \`${p.folder}\` |`)];
await fs.writeFile(path.join(OUT, 'schedule.md'), schedule.join('\n') + '\n');
await browser.close();
console.log(`\nDone → ${OUT}/ (${posts.length} post${posts.length > 1 ? 's' : ''})`);
