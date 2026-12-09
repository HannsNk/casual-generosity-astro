// Shared by generate.mjs, preview.mjs and new.mjs.
//
// Each post is one Markdown file in scripts/social/posts/: YAML frontmatter holds
// everything that appears on the slides, the body is the Instagram caption.
// Post files are self-contained — title, hook and image are copied from
// activities.json when the post is created, so edits here never touch the site
// and later Airtable changes never silently change a scheduled post.

import fs from 'node:fs/promises';
import path from 'node:path';
import { parse, stringify } from 'yaml';

export const POSTS_DIR = 'scripts/social/posts';
export const DEFAULT_TAGS = ['#CasuallyGenerous'];
export const CAPTION_LIMIT = 2200;
export const HASHTAG_LIMIT = 30;

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/;

export async function loadPosts(dir = POSTS_DIR) {
  const files = (await fs.readdir(dir)).filter(f => f.endsWith('.md')).sort();
  const posts = [];
  for (const file of files) {
    const raw = await fs.readFile(path.join(dir, file), 'utf8');
    const m = raw.match(FRONTMATTER);
    if (!m) throw new Error(`${file}: missing --- frontmatter --- block`);
    let data;
    try {
      data = parse(m[1]) ?? {};
    } catch (err) {
      throw new Error(`${file}: ${err.message}`);
    }
    const post = { ...data, date: String(data.date ?? ''), time: String(data.time ?? ''), caption: m[2].trim(), file };
    post.day = weekday(post.date);
    // Output folder, e.g. 2026-10-27_carousel_<slug>. Posts without a slug (roundups etc.) use the file name.
    const name = file.replace(/\.md$/, '').replace(/^\d{4}-\d{2}-\d{2}_/, '').replace(new RegExp(`^${post.type}_`), '');
    post.folder = `${post.date}_${post.type}_${post.slug ?? name}`;
    posts.push(post);
  }
  return posts.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}

export function serialize(data, caption = '') {
  return `---\n${stringify(data, { lineWidth: 0 })}---\n\n${caption.trim()}\n`;
}

const weekday = date => (/^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' }) : '?');

// Ask Pexels' CDN for a right-sized crop; leave other URLs untouched.
// Non-URL values are local files relative to the posts folder; `local` maps them to something the page can load.
export const imageSrc = (image, local) => {
  if (!image) return '';
  if (/^https?:\/\//.test(image)) return image.includes('images.pexels.com') ? `${image.split('?')[0]}?auto=compress&cs=tinysrgb&w=1000&h=667&fit=crop` : image;
  return local(image);
};

// Turn one post into an ordered list of [templateKind, data] slides.
export function slidesFor(p, local) {
  const photo = { image: imageSrc(p.image, local), imagePosition: p.imagePosition };
  if (p.type === 'card') {
    return [['card', { tier: p.tier, title: p.title, hook: p.hook, ...photo }]];
  }
  if (p.type === 'carousel') {
    const n = 5, pg = i => `${i}/${n}`;
    return [
      ['hook', { tier: p.tier, kicker: p.kicker, text: p.headline }],
      ['card', { tier: p.tier, title: p.title, hook: p.hook, ...photo, page: pg(2) }],
      ['steps', { tier: p.tier, title: p.title, steps: p.steps ?? [], page: pg(3) }],
      ['why', { tier: p.tier, text: p.why, page: pg(4) }],
      ['cta', { tier: p.tier, page: pg(5) }],
    ];
  }
  if (p.type === 'list') {
    // Cover, one slide per item, closing card. Instagram allows up to 20 slides, so up to 18 items.
    const items = p.items ?? [], n = items.length + 2, pg = i => `${i}/${n}`;
    return [
      ['hook', { tier: p.tier, kicker: p.kicker, text: p.headline }],
      ...items.map((it, i) => ['listItem', { list: p.list, footRight: p.itemFoot, big: it.big ?? i + 1, ...it, tier: it.tier ?? p.tier, page: pg(i + 2) }]),
      ['cta', { tier: p.tier, ...(p.cta ?? {}), page: pg(n) }],
    ];
  }
  if (p.type === 'notice') {
    return [['notice', { tier: p.tier, stamp: p.stamp, title: p.title, body: p.body, items: p.items ?? [], cta: p.cta, footRight: p.footRight }]];
  }
  if (p.type === 'instead') {
    return [['instead', { tier: p.tier, x: p.x, y: p.y, note: p.note }]];
  }
  if (p.type === 'roundup') {
    return [['roundup', { kicker: p.kicker, title: p.title, items: p.items ?? [] }]];
  }
  if (p.type === 'intro') {
    const n = 4, pg = i => `${i}/${n}`;
    return [['introCover', {}], ['introPlans', { items: p.items ?? [], page: pg(2) }], ['introTiers', { page: pg(3) }], ['introCta', { page: pg(4) }]];
  }
  if (p.type === 'daily') {
    // Feed carousel (2 slides), one story frame and five reel beats, all from the same fields.
    // The third value names the output file; generate.mjs turns the reel beats into reel.mp4.
    const d = dailyFields(p);
    return [
      ['daily', { ...d, page: '1/2' }, '01'],
      ['why', { tier: d.tier, text: p.why, page: '2/2', footRight: 'Full how-to: link in bio' }, '02'],
      ['dailyStory', d, 'story'],
      ...REEL_BEATS.map(([beat], i) => ['reelBeat', { ...d, beat }, `reel-${i + 1}`]),
    ];
  }
  if (p.type === 'stories') {
    return [...(p.frames ?? []).map(f => ['story', f]), ...(p.covers ?? []).map(c => ['cover', c])];
  }
  throw new Error(`${p.file}: unknown post type "${p.type}"`);
}

// Daily format defaults. Override any of these in the post file.
export const REEL_BEATS = [['hook', 2], ['takes', 1.8], ['title', 2.5], ['steps', 4.5], ['end', 3]]; // [beat, seconds]
export const dailyFields = p => ({
  tier: p.tier, title: p.title, steps: p.steps ?? [], where: p.where,
  series: p.series ?? 'One generous thing a day',
  hookLine: p.hookLine ?? 'Stop scrolling.',
  takesLine: p.takesLine ?? `This takes ${p.takes ?? 'TODO'}.`,
  endLine: p.endLine ?? 'Done? Send this to someone who\'d do it too.',
});

// Skips any tag the caption already uses inline, so #CasuallyGenerous never appears twice.
export const tagsFor = p => [...DEFAULT_TAGS, ...(p.tags ?? [])].filter(t => !p.caption.includes(t)).join(' ');
export const captionText = p => `${p.caption}\n\n${tagsFor(p)}`.trim();

// Things worth fixing before a post goes out. Shown in the preview, printed by generate.
export function problems(p) {
  const out = [];
  const text = JSON.stringify(p);
  if (/TODO/.test(text)) out.push('Still has TODO placeholders');
  if (['card', 'carousel'].includes(p.type) && !p.image) out.push('No image');
  if (p.type !== 'stories' && !p.caption) out.push('No caption');
  const cap = captionText(p);
  if (cap.length > CAPTION_LIMIT) out.push(`Caption is ${cap.length} characters (Instagram max ${CAPTION_LIMIT})`);
  const tags = cap.match(/#\w+/g) ?? [];
  if (tags.length > HASHTAG_LIMIT) out.push(`${tags.length} hashtags (Instagram max ${HASHTAG_LIMIT})`);
  if (p.type === 'list' && (p.items ?? []).length > 18) out.push(`${p.items.length} items: Instagram carousels max out at 20 slides (18 items + cover + closing card)`);
  if (/ - |—|–/.test(JSON.stringify({ ...p, file: '' }))) out.push('Has a dash used as punctuation (brand voice: no em dashes, use a full stop or comma)');
  if (p.type === 'daily' && (p.steps ?? []).some(st => st.length > 80)) out.push('A step is over 80 characters (keep steps short so they stay big on the slide)');
  if (p.day === '?') out.push(`Date "${p.date}" isn't YYYY-MM-DD`);
  return out;
}
