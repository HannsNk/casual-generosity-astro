// Live preview of every post in scripts/social/posts/ — edit a post file, save, and the page reloads.
//
//   npm run social:preview                    → http://localhost:4400
//   npm run social:preview -- --port=5000
//
// Each post has a "Render PNGs" button that runs generate.mjs for just that post.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const HERE = path.join(ROOT, 'scripts/social');
const arg = (name, fallback) => process.argv.find(a => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=') ?? fallback;
const PORT = Number(arg('port', 4400));

const fonts = {
  bri: '/fonts/@fontsource/bricolage-grotesque/bricolage-grotesque-latin-800-normal.woff2',
  news: '/fonts/@fontsource/newsreader/newsreader-latin-400-normal.woff2',
  newsItalic: '/fonts/@fontsource/newsreader/newsreader-latin-400-italic.woff2',
  mono: '/fonts/@fontsource/space-mono/space-mono-latin-400-normal.woff2',
  monoBold: '/fonts/@fontsource/space-mono/space-mono-latin-700-normal.woff2',
};

// Re-import the templates and post loader after every change, so template edits show up without a restart.
let version = 0;
const load = async () => ({
  ...(await import(`${pathToFileURL(path.join(HERE, 'templates.mjs')).href}?v=${version}`)),
  ...(await import(`${pathToFileURL(path.join(HERE, 'posts.mjs')).href}?v=${version}`)),
});

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const local = file => `/local/${file.split(/[\\/]/).map(encodeURIComponent).join('/')}`;
const SCALE = 0.3;

async function indexPage(only) {
  const m = await load();
  const postsDir = path.join(ROOT, m.POSTS_DIR);
  let posts;
  try {
    posts = await m.loadPosts(postsDir);
  } catch (err) {
    return shell(`<div class="err"><b>Couldn't read the post files</b><pre>${esc(err.message)}</pre></div>`);
  }
  const shown = posts.filter(p => !only || p.date.startsWith(only) || p.folder === only);
  const months = [...new Set(posts.map(p => p.date.slice(0, 7)))];
  const nav = `<nav><a href="/" class="${only ? '' : 'on'}">All</a>${months.map(mo => `<a href="/?only=${mo}" class="${only === mo ? 'on' : ''}">${mo}</a>`).join('')}
    <button data-render="${esc(only)}">Render ${only ? `all in ${esc(only)}` : 'all'}</button></nav>`;

  const body = shown.map(p => {
    let slides, error = '';
    try {
      slides = m.slidesFor(p, local);
    } catch (err) {
      slides = [];
      error = err.message;
    }
    const issues = [...m.problems(p), ...(error ? [error] : [])];
    const cap = m.captionText(p);
    const thumbs = slides.map(([kind], i) => {
      const [w, h] = m.SIZES[kind] ?? [1080, 1350];
      const src = `/slide?file=${encodeURIComponent(p.file)}&n=${i}&v=${version}`;
      return `<a class="thumb" href="${src}" target="_blank" style="width:${w * SCALE}px;height:${h * SCALE}px" title="Open full size">
        <iframe src="${src}" width="${w}" height="${h}" loading="lazy" tabindex="-1" style="transform:scale(${SCALE})"></iframe></a>`;
    }).join('');
    const abs = path.join(postsDir, p.file);
    return `<section id="${esc(p.folder)}">
      <header>
        <div><h2>${esc(p.label)}</h2>
          <p class="meta">${esc(p.date)} (${esc(p.day)}) · ${esc(p.time)} · ${esc(p.type)} · <a href="vscode://file/${esc(abs.replace(/\\/g, '/'))}">${esc(p.file)}</a></p></div>
        <button data-render="${esc(p.folder)}">Render PNGs</button>
      </header>
      ${issues.length ? `<ul class="issues">${issues.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
      <div class="slides">${thumbs}</div>
      ${p.caption ? `<details><summary>Caption · ${cap.length} / ${m.CAPTION_LIMIT} characters</summary><pre>${esc(cap)}</pre></details>` : ''}
    </section>`;
  }).join('');
  return shell(nav + (body || '<p>No posts match.</p>'));
}

const shell = content => `<!doctype html><html><head><meta charset="utf-8"><title>Instagram preview</title><style>
body{margin:0;font:15px/1.45 system-ui,sans-serif;background:#EFEEE7;color:#17161A}
main{max-width:1500px;margin:0 auto;padding:24px}
nav{display:flex;gap:8px;align-items:center;flex-wrap:wrap;position:sticky;top:0;background:#EFEEE7;padding:12px 0;z-index:1;border-bottom:1px solid #CFCCC0}
nav a{padding:4px 10px;border-radius:4px;color:inherit;text-decoration:none}nav a.on{background:#17161A;color:#fff}
nav button{margin-left:auto}
button{font:inherit;padding:6px 14px;border:2px solid #17161A;background:#FBFAF6;cursor:pointer}button:disabled{opacity:.5;cursor:wait}
section{background:#FBFAF6;border:1px solid #CFCCC0;margin:20px 0;padding:18px 20px}
header{display:flex;justify-content:space-between;gap:16px;align-items:start}
h2{margin:0;font-size:18px}.meta{margin:2px 0 0;color:#55535E;font-size:13px}.meta a{color:inherit}
.issues{margin:10px 0 0;padding:8px 12px 8px 30px;background:#FDE8EC;color:#9B1C36;border-radius:4px}
.slides{display:flex;gap:14px;overflow-x:auto;padding:14px 0 6px}
.thumb{flex:none;overflow:hidden;position:relative;box-shadow:0 1px 4px #0003}
.thumb iframe{border:0;transform-origin:0 0;pointer-events:none;position:absolute;top:0;left:0}
details{margin-top:8px}summary{cursor:pointer;color:#55535E}pre{white-space:pre-wrap;font:14px/1.5 system-ui,sans-serif;background:#EFEEE7;padding:12px;margin:8px 0 0;max-width:70ch}
.err{background:#FDE8EC;color:#9B1C36;padding:16px;margin-top:20px}
#log{position:fixed;right:16px;bottom:16px;max-width:520px;max-height:50vh;overflow:auto;background:#17161A;color:#EFEEE7;margin:0;padding:12px 14px;font:12px/1.5 ui-monospace,monospace;display:none}
</style></head><body><main>${content}</main><pre id="log"></pre><script>
new EventSource('/events').onmessage = () => location.reload();
const log = document.getElementById('log');
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-render]'); if (!b) return;
  document.querySelectorAll('[data-render]').forEach(x => x.disabled = true);
  log.style.display = 'block'; log.textContent = 'Rendering…\\n';
  const r = await fetch('/render?only=' + encodeURIComponent(b.dataset.render), { method: 'POST' });
  log.textContent = await r.text();
  document.querySelectorAll('[data-render]').forEach(x => x.disabled = false);
  setTimeout(() => log.style.display = 'none', 8000);
});
</script></body></html>`;

async function slidePage(file, n) {
  const m = await load();
  const posts = await m.loadPosts(path.join(ROOT, m.POSTS_DIR));
  const p = posts.find(x => x.file === file);
  if (!p) return null;
  const slide = m.slidesFor(p, local)[n];
  return slide ? m.page(slide[0], slide[1], fonts) : null;
}

// Serves a file only if it sits inside `dir` — no ../ escapes.
function sendFile(res, dir, rel) {
  const file = path.resolve(dir, rel);
  if (!file.startsWith(path.resolve(dir) + path.sep) || !fs.existsSync(file)) return notFound(res);
  const type = { '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.avif': 'image/avif' }[path.extname(file).toLowerCase()];
  res.writeHead(200, { 'content-type': type ?? 'application/octet-stream', 'cache-control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}
const notFound = res => { res.writeHead(404); res.end('Not found'); };

const clients = new Set();
let timer;
const changed = () => {
  clearTimeout(timer);
  timer = setTimeout(() => { version++; for (const c of clients) c.write('data: reload\n\n'); }, 150);
};
fs.watch(path.join(ROOT, 'scripts/social/posts'), { recursive: true }, changed);
fs.watch(HERE, (_, f) => f && f.endsWith('.mjs') && changed());

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(await indexPage(url.searchParams.get('only') ?? ''));
    }
    if (url.pathname === '/slide') {
      const html = await slidePage(url.searchParams.get('file'), Number(url.searchParams.get('n')));
      if (!html) return notFound(res);
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(html);
    }
    if (url.pathname.startsWith('/fonts/@fontsource/')) {
      const [, , scope, pkg, file] = url.pathname.split('/');
      return sendFile(res, path.join(ROOT, 'node_modules', scope, pkg, 'files'), decodeURIComponent(file));
    }
    if (url.pathname.startsWith('/local/')) {
      return sendFile(res, path.join(ROOT, 'scripts/social/posts'), decodeURIComponent(url.pathname.slice('/local/'.length)));
    }
    if (url.pathname === '/events') {
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
      res.write(': connected\n\n');
      clients.add(res);
      return req.on('close', () => clients.delete(res));
    }
    if (url.pathname === '/render' && req.method === 'POST') {
      const only = url.searchParams.get('only');
      const child = spawn(process.execPath, [path.join(HERE, 'generate.mjs'), ...(only ? [`--only=${only}`] : [])], { cwd: ROOT });
      let out = '';
      child.stdout.on('data', d => (out += d));
      child.stderr.on('data', d => (out += d));
      return child.on('close', code => {
        res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
        res.end(out + (code ? `\nFailed (exit ${code})` : ''));
      });
    }
    notFound(res);
  } catch (err) {
    res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' });
    res.end(err.stack);
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Instagram preview → http://localhost:${PORT}  (Ctrl+C to stop)`));
