// Creates a post file in scripts/social/posts/, pre-filled from activities.json.
// Edit the file afterwards (npm run social:preview shows it live), then render with npm run social.
//
//   npm run social:new -- card     <slug> <date>
//   npm run social:new -- carousel <slug> <date>
//   npm run social:new -- instead  <slug> <date>
//   npm run social:new -- roundup  <slug>,<slug>,<slug> <date> --name=cold-weekend
//   npm run social:new -- daily    <slug>,<slug>,… <first-date>   → one daily post per slug, on consecutive days
//
// Options: --time=18:00 (default 18:00)   --data=path.json (default src/data/activities.json)

import fs from 'node:fs/promises';
import path from 'node:path';
import { serialize, POSTS_DIR } from './posts.mjs';

const arg = (name, fallback) => process.argv.find(a => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=') ?? fallback;
const [type, slugArg, date] = process.argv.slice(2).filter(a => !a.startsWith('--'));
const TYPES = ['card', 'carousel', 'instead', 'roundup', 'daily'];

if (!TYPES.includes(type) || !slugArg || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? '')) {
  console.error(`Usage: npm run social:new -- <${TYPES.join('|')}> <slug> <YYYY-MM-DD> [--time=18:00] [--name=…]`);
  process.exit(1);
}

const activities = JSON.parse(await fs.readFile(arg('data', 'src/data/activities.json'), 'utf8'));
const bySlug = new Map(activities.map(a => [a.slug, a]));
const get = slug => {
  const a = bySlug.get(slug);
  if (!a) {
    console.error(`Activity "${slug}" not found. Close matches: ${activities.map(a => a.slug).filter(s => s.includes(slug.split('-')[0])).slice(0, 5).join(', ') || 'none'}`);
    process.exit(1);
  }
  return a;
};

if (type === 'daily') {
  // Batch: one file per slug, one day apart. Steps are drafted from the activity's bullet points: trim them to 3 short lines.
  const slugs = slugArg.split(',').map(s => s.trim()).filter(Boolean);
  for (const [i, slug] of slugs.entries()) {
    const a = get(slug);
    const day = new Date(`${date}T12:00:00Z`); day.setUTCDate(day.getUTCDate() + i);
    const d = day.toISOString().slice(0, 10);
    const bullets = (a.instructions ?? '').split('\n').filter(l => l.startsWith('- ')).map(l => l.slice(2).split(/(?<=\.)\s/)[0]).slice(0, 3);
    const mins = /^\d+(-\d+)? min$/.test(a.time) ? `${a.time.split(/[- ]/)[0]} minutes` : 'TODO: e.g. 5 minutes';
    const data = { date: d, time: arg('time', '12:30'), type, label: `Daily: ${a.title}`, slug: a.slug, tier: a.tier,
      takes: mins, where: 'TODO: e.g. From your phone (or delete this line)', title: a.title,
      steps: bullets.length ? bullets : ['TODO: step 1', 'TODO: step 2', 'TODO: step 3'], why: a.why };
    const caption = `${a.title}. This takes ${mins}.\n\n${a.hook}\n\nDone it? Reply with a ✓, or send this to someone who'd do it too. Full how-to at the link in bio.`;
    const file = path.join(POSTS_DIR, `${d}_daily_${a.slug}.md`);
    try { await fs.access(file); console.error(`${file} already exists, skipped`); continue; } catch {}
    await fs.writeFile(file, serialize(data, caption));
    console.log(`Created ${file}`);
  }
  console.log(`Check steps, takes and where in npm run social:preview, then npm run social -- --only=${date.slice(0, 7)}`);
  process.exit(0);
}

const base = { date, time: arg('time', '18:00'), type };
let data, name;

if (type === 'roundup') {
  name = arg('name', 'roundup');
  data = { ...base, label: 'TODO: short label for the schedule', kicker: 'TODO: e.g. This weekend', title: 'TODO: e.g. Three small things for a cold weekend',
    items: slugArg.split(',').map(s => { const a = get(s.trim()); return { tier: a.tier, title: a.title }; }) };
} else {
  const a = get(slugArg);
  name = a.slug;
  const activity = { label: a.title, slug: a.slug, tier: a.tier };
  if (type === 'card') data = { ...base, ...activity, title: a.title, hook: a.hook, image: a.image, imagePosition: 'center' };
  if (type === 'carousel') data = { ...base, ...activity, kicker: 'TODO: e.g. Free · 60 minutes · bring friends', headline: 'TODO: the question or hook on the cover slide',
    title: a.title, hook: a.hook, image: a.image, imagePosition: 'center',
    steps: ['TODO: step 1', 'TODO: step 2', 'TODO: step 3', 'TODO: step 4'], why: a.why || 'TODO: why it matters' };
  if (type === 'instead') data = { ...base, ...activity, x: 'TODO: the plan people already have, e.g. Pub night with friends', y: a.title, note: a.hook };
}

const file = path.join(POSTS_DIR, `${date}_${type}_${name}.md`);
try {
  await fs.access(file);
  console.error(`${file} already exists — edit it instead, or pick another --name.`);
  process.exit(1);
} catch {}

const caption = type === 'roundup' ? 'TODO: caption' : `TODO: caption\n\n(Activity hook for reference: ${get(slugArg).hook})`;
await fs.writeFile(file, serialize(data, caption));
console.log(`Created ${file}\nEdit it while running npm run social:preview, then npm run social -- --only=${date}`);
