// Notes: a paragraph that ends with a link to an activity page
// ("...enjoy the food. [Learn what to do if someone is choking](/learn-....html)")
// becomes the paragraph plus a small activity card. On wide screens the card
// floats in a column beside its paragraph; on narrow screens it follows it.
// Activity data is read on every run, so it matches whatever
// activities.json the build has (the deploy refreshes it from Airtable first).
import { readFileSync } from 'node:fs';
import { resizePexelsUrl } from './pexels.js';

const DATA = new URL('../data/activities.json', import.meta.url);
const LINK = /^\/([a-z0-9-]+)\.html$/;

const isBlank = (n) => n.type === 'text' && !n.value.trim();
const text = (value) => ({ type: 'text', value });
const el = (tagName, className, children = [], extra = {}) => ({
  type: 'element', tagName, properties: { className, ...extra }, children,
});

function card(a) {
  const img = resizePexelsUrl(a.image, 480, 320);
  const meta = [a.cost.join(' / '), a.time].filter(Boolean).join(' · ');
  return el('a', ['note-act', `t-${a.tier}`, ...(img ? [] : ['note-act--noimg'])], [
    ...(img ? [el('img', ['note-act-img'], [], { src: img, alt: '', loading: 'lazy', width: 480, height: 320 })] : []),
    el('span', ['note-act-body'], [
      el('span', ['note-act-meta'], [el('span', ['stamp'], [text(a.tier)]), text(meta)]),
      el('span', ['note-act-title'], [text(a.title)]),
      el('span', ['note-act-hook'], [text(a.hook)]),
      el('span', ['note-act-cta'], [text('How to do it →')]),
    ]),
  ], { href: `/${a.slug}.html` });
}

export default function rehypeActivityCards() {
  return (tree) => {
    let activities;
    try {
      activities = new Map(JSON.parse(readFileSync(DATA, 'utf8')).map((a) => [a.slug, a]));
    } catch {
      return;
    }
    tree.children = tree.children.map((node) => {
      if (node.type !== 'element' || node.tagName !== 'p') return node;
      const kids = node.children;
      let i = kids.length - 1;
      while (i >= 0 && isBlank(kids[i])) i--;
      const last = kids[i];
      if (!last || last.type !== 'element' || last.tagName !== 'a') return node;
      const slug = String(last.properties?.href ?? '').match(LINK)?.[1];
      const a = slug && activities.get(slug);
      if (!a) return node;
      const rest = kids.slice(0, i);
      // A paragraph that was only the link turns into just the card.
      if (rest.every(isBlank)) return el('div', ['note-pick', 'note-pick-solo'], [card(a)]);
      const prev = rest[rest.length - 1];
      if (prev?.type === 'text') prev.value = prev.value.replace(/\s+$/, '');
      // Card first so it can float beside the paragraph's first line on wide
      // screens; CSS moves it below the paragraph on narrow ones.
      return el('div', ['note-pick'], [card(a), { ...node, children: rest }]);
    });
  };
}
