// Renders the default link-preview image (og:image / twitter:image) used by
// Base.astro when a page doesn't pass its own `image`.
//
//   npm run share-image
//
// Output: public/<OUT>. WhatsApp, Instagram, iMessage etc. cache preview
// images by URL, so when the design changes, bump OUT to a new filename and
// update the matching path in src/layouts/Base.astro.

import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const OUT = 'share-image-2026-12.jpg';

const ROOT = process.cwd();
const nm = (pkg, file) => pathToFileURL(path.join(ROOT, 'node_modules', pkg, 'files', file)).href;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Bri;src:url(${nm('@fontsource/bricolage-grotesque', 'bricolage-grotesque-latin-800-normal.woff2')})}
@font-face{font-family:Mono;src:url(${nm('@fontsource/space-mono', 'space-mono-latin-400-normal.woff2')})}
@font-face{font-family:Mono;font-weight:700;src:url(${nm('@fontsource/space-mono', 'space-mono-latin-700-normal.woff2')})}
:root{--paper:#EFEEE7;--card:#FBFAF6;--ink:#17161A;--ink-soft:#55535E;--pink:#F0355F;--blue:#2350D8;--green:#0B8F63;--edge:6px}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:var(--paper);color:var(--ink);overflow:hidden}
.frame{height:100%;padding:72px 84px;display:flex;flex-direction:column;justify-content:center}
.word{font-family:Bri;font-size:118px;letter-spacing:-.035em;line-height:1;text-shadow:5px 5px 0 var(--pink)}
.tag{font-family:Bri;font-size:52px;letter-spacing:-.025em;line-height:1.05;margin-top:30px}
.row{display:flex;align-items:center;justify-content:space-between;margin-top:56px}
.url{font-family:Mono;font-weight:700;font-size:34px;background:var(--card);border:var(--edge) solid var(--ink);padding:16px 30px 14px;box-shadow:14px 14px 0 var(--blue)}
.bars{display:flex;gap:14px}.bars i{display:block;width:74px;height:16px}
</style></head><body><div class="frame">
  <div class="word">CasuallyGenerous</div>
  <div class="tag">Make your plans a little better.</div>
  <div class="row">
    <span class="url">casuallygenerous.com</span>
    <span class="bars"><i style="background:var(--pink)"></i><i style="background:var(--blue)"></i><i style="background:var(--green)"></i></span>
  </div>
</div></body></html>`;

const tmp = path.join(ROOT, '_share-image.html');
await fs.writeFile(tmp, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await tab.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle' });
await tab.evaluate(() => document.fonts.ready);
await tab.screenshot({ path: path.join(ROOT, 'public', OUT), type: 'jpeg', quality: 90 });
await browser.close();
await fs.rm(tmp);
console.log(`✓ public/${OUT}`);
