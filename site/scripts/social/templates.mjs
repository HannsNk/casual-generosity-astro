// Instagram post templates — 1080×1350 (4:5), built from the site's riso design tokens.
// Each template returns an HTML fragment; page() wraps it with fonts + tokens.

const TOKENS = `
:root{--paper:#EFEEE7;--paper-deep:#E5E3DA;--card:#FBFAF6;--ink:#17161A;--ink-soft:#55535E;--rule:#CFCCC0;
--pink:#F0355F;--blue:#2350D8;--green:#0B8F63;--edge:8px;--off:22px}
.t-Spontaneous{--tier:var(--pink)}.t-Planned{--tier:var(--blue)}.t-Committed{--tier:var(--green)}
*{margin:0;box-sizing:border-box}
body{background:var(--paper);color:var(--ink);font-family:News;overflow:hidden;position:relative}
.frame{position:absolute;inset:0;padding:80px 80px 70px;display:flex;flex-direction:column;overflow:hidden}
.mono{font-family:Mono;text-transform:uppercase;letter-spacing:.08em}
.disp{font-family:Bri;letter-spacing:-.025em;line-height:.98}
.stamp{display:inline-block;font-family:Mono;font-weight:700;font-size:26px;letter-spacing:.1em;text-transform:uppercase;background:var(--tier);color:var(--card);padding:10px 18px 8px}
.card{position:relative;background:var(--card);border:var(--edge) solid var(--ink);box-shadow:var(--off) var(--off) 0 var(--tier)}
.photo{position:relative;aspect-ratio:3/2;border-bottom:var(--edge) solid var(--ink);background:repeating-linear-gradient(135deg,var(--paper-deep) 0 18px,var(--paper) 18px 36px);display:grid;place-items:center;overflow:hidden}
.photo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.photo span{font-family:Mono;font-size:24px;color:var(--ink-soft);letter-spacing:.1em}
.foot{margin-top:auto;padding-top:30px;display:flex;justify-content:space-between;align-items:end;font-family:Mono;font-size:24px;letter-spacing:.06em}
.foot b{font-family:Bri;font-size:32px;letter-spacing:-.01em;font-weight:normal}
.pager{font-family:Mono;font-size:24px;color:var(--ink-soft)}
.rule{height:var(--edge);background:var(--ink)}
`;

const plusList = (items, size) => items.map(it => `<div style="display:flex;gap:24px;padding:${size * 0.42}px 0;border-top:3px solid var(--ink)">
      <span class="disp" style="font-size:${size * 1.2}px;line-height:.9;color:var(--tier)">+</span><p data-fit style="font-size:${size}px;line-height:1.25">${esc(it)}</p></div>`).join('');
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const foot = (right = 'Link in bio →') => `<div class="foot"><b>CasuallyGenerous</b><span class="mono">${esc(right)}</span></div>`;
const pager = p => (p ? `<span class="pager">${esc(p)}</span>` : '');

export const templates = {
  // Single activity card — feed workhorse and carousel slide 2
  card: d => `<div class="frame t-${d.tier}">
    ${d.page ? `<div style="text-align:right;margin:-20px 0 0">${pager(d.page)}</div>` : ''}
    <div class="card" style="margin-top:20px">
      <div class="photo"><span>ACTIVITY PHOTO · 3:2</span>${d.image ? `<img src="${esc(d.image)}" style="object-position:${esc(d.imagePosition ?? 'center')}" onerror="this.remove()">` : ''}</div>
      <div style="padding:44px 48px 50px">
        <span class="stamp">${d.tier}</span>
        <h1 class="disp" data-fit style="font-size:80px;margin:28px 0 22px">${esc(d.title)}</h1>
        <p data-fit style="font-size:36px;line-height:1.3;color:var(--ink-soft)">${esc(d.hook)}</p>
      </div>
    </div>${foot()}</div>`,

  // Carousel cover — big question on a tier-colour field
  hook: d => `<div class="frame t-${d.tier}" style="background:var(--tier);color:var(--card)">
    <span class="mono" style="font-size:28px">${esc(d.kicker)}</span>
    <h1 class="disp" data-fit style="font-size:132px;margin-top:auto">${esc(d.text)}</h1>
    <div class="mono" style="margin-top:60px;display:flex;justify-content:space-between;font-size:26px"><span>Swipe →</span><span>CasuallyGenerous</span></div></div>`,

  steps: d => `<div class="frame t-${d.tier}">
    <div style="display:flex;justify-content:space-between"><span class="stamp">How to</span>${pager(d.page)}</div>
    <h2 class="disp" data-fit style="font-size:72px;margin:46px 0 44px">${esc(d.title)}</h2>
    ${d.steps.map((s, i) => `<div style="display:flex;gap:34px;padding:30px 0;border-top:3px solid var(--ink)">
      <span class="disp" style="font-size:68px;color:var(--tier);min-width:56px">${i + 1}</span>
      <p data-fit style="font-size:38px;line-height:1.3">${esc(s)}</p></div>`).join('')}
    ${foot('')}</div>`,

  why: d => `<div class="frame t-${d.tier}">
    <div style="display:flex;justify-content:space-between"><span class="stamp">Why it matters</span>${pager(d.page)}</div>
    <p data-fit style="font-style:italic;font-size:60px;line-height:1.22;margin-top:auto">${esc(d.text)}</p>
    <div style="height:var(--edge);width:180px;background:var(--tier);margin:56px 0 auto"></div>
    ${foot(d.footRight ?? '')}</div>`,

  cta: d => `<div class="frame t-${d.tier}">
    <div style="text-align:right">${pager(d.page)}</div>
    <div class="card" style="margin:auto 0;padding:70px 60px">
      <h2 class="disp" data-fit style="font-size:96px">${esc(d.title ?? "Send this to the person you'd do it with.")}</h2>
      <p data-fit style="font-size:40px;line-height:1.3;margin-top:36px;color:var(--ink-soft)">${esc(d.body ?? 'Then pick a day. More ideas like this at the link in bio. Most of them are free.')}</p>
    </div>${foot(d.footRight ?? 'casuallygenerous.com')}</div>`,

  // One idea from a list post (Notes round-ups, help wanted). Big number or label with a riso offset, then the card.
  listItem: d => `<div class="frame t-${d.tier}">
    <div style="display:flex;justify-content:space-between;align-items:start;gap:40px"><span class="mono" style="font-size:26px;color:var(--ink-soft)">${esc(d.list)}</span>${pager(d.page)}</div>
    <div class="disp" style="font-size:${String(d.big).length > 2 ? 250 : 340}px;line-height:.8;letter-spacing:0;margin-top:50px;text-shadow:14px 14px 0 var(--tier)">${esc(d.big)}</div>
    <div class="card" style="margin:auto 0 40px;padding:50px 54px 56px">
      <div style="display:flex;gap:20px;align-items:center;flex-wrap:wrap"><span class="stamp">${esc(d.stamp ?? d.tier)}</span>${d.label ? `<span class="mono" style="font-size:24px;color:var(--ink-soft)">${esc(d.label)}</span>` : ''}</div>
      <h1 class="disp" data-fit style="font-size:84px;margin:30px 0 26px">${esc(d.title)}</h1>
      ${d.quote
        ? `<p data-fit style="font-size:38px;line-height:1.36;font-style:italic;white-space:pre-line;border-left:var(--edge) solid var(--tier);padding-left:30px">${esc(d.text)}</p>`
        : `<p data-fit style="font-size:42px;line-height:1.32;color:var(--ink-soft)">${esc(d.text)}</p>`}
    </div>${foot(d.footRight ?? 'Save it for later').replace('class="foot"', 'class="foot" style="margin-top:0;padding-top:0"')}</div>`,

  // Takes a plan people already have (x) and adds one generous thing to it (y)
  instead: d => `<div class="frame t-${d.tier}">
    <span class="mono" style="font-size:28px;color:var(--ink-soft)">Your plan</span>
    <h2 class="disp" data-fit style="font-size:96px;margin-top:20px;color:var(--ink-soft)">${esc(d.x)}</h2>
    <div class="rule" style="margin:70px 0"></div>
    <span class="mono" style="font-size:28px">Add</span>
    <h1 class="disp" data-fit style="font-size:104px;margin-top:20px;text-shadow:5px 5px 0 var(--tier)">${esc(d.y)}</h1>
    <p data-fit style="font-size:38px;line-height:1.3;margin-top:44px;color:var(--ink-soft)">${esc(d.note)}</p>
    ${foot()}</div>`,

  roundup: d => `<div class="frame">
    <span class="mono" style="font-size:28px;color:var(--ink-soft)">${esc(d.kicker)}</span>
    <h1 class="disp" data-fit style="font-size:92px;margin:20px 0 56px">${esc(d.title)}</h1>
    ${d.items.map(it => `<div class="card t-${it.tier}" style="padding:32px 38px;margin-bottom:46px;box-shadow:14px 14px 0 var(--tier)">
      <span class="stamp" style="font-size:22px">${it.tier}</span>
      <h3 class="disp" data-fit style="font-size:52px;margin-top:18px">${esc(it.title)}</h3></div>`).join('')}
    ${foot()}</div>`,
  // ---------- Intro carousel (pinned first post) ----------
  introCover: d => `<div class="frame t-Spontaneous" style="background:var(--tier);color:var(--card)">
    <span class="mono" style="font-size:28px">Hello, new here</span>
    <h1 class="disp" data-fit style="font-size:124px;margin-top:auto">Make your plans a little better.</h1>
    <p style="font-size:42px;line-height:1.3;margin-top:44px">Doing a little good rarely takes a lot. Next time you make plans, add something generous to them.</p>
    <div class="mono" style="margin-top:60px;display:flex;justify-content:space-between;font-size:26px"><span>Swipe →</span><span>CasuallyGenerous</span></div></div>`,

  introPlans: d => `<div class="frame t-Planned">
    <div style="display:flex;justify-content:space-between;align-items:start"><span class="mono" style="font-size:28px;color:var(--ink-soft)">You've got plans anyway</span>${pager(d.page)}</div>
    <h1 class="disp" style="font-size:88px;margin:20px 0 50px">Make them generous.</h1>
    ${d.items.map(it => `<div class="t-${it.tier}" style="padding:26px 0;border-top:3px solid var(--ink)">
      <span class="mono" style="font-size:24px;color:var(--ink-soft)">${it.tier}</span>
      <p data-fit style="font-size:44px;line-height:1.25;margin-top:10px"><span class="disp" style="color:var(--tier)">+</span> ${esc(it.title)}</p>
      <p data-fit style="font-size:30px;line-height:1.3;margin-top:8px;color:var(--ink-soft)">${esc(it.hook)}</p></div>`).join('')}
    <p style="font-size:36px;line-height:1.3;margin-top:24px;color:var(--ink-soft)">All of it is free.</p>
    ${foot('')}</div>`,

  introTiers: d => `<div class="frame">
    <div style="display:flex;justify-content:space-between;align-items:start"><span class="mono" style="font-size:28px;color:var(--ink-soft)">Every idea has a tier</span>${pager(d.page)}</div>
    <h1 class="disp" style="font-size:88px;margin:20px 0 54px">Pick by effort.</h1>
    ${TIERS.map(([t, line]) => `<div class="card t-${t}" style="padding:30px 38px;margin-bottom:44px;box-shadow:14px 14px 0 var(--tier)">
      <span class="stamp" style="font-size:22px">${t}</span>
      <p style="font-size:38px;line-height:1.28;margin-top:16px">${line}</p></div>`).join('')}
    ${foot('')}</div>`,

  introCta: d => `<div class="frame t-Committed">
    <div style="text-align:right">${pager(d.page)}</div>
    <div class="card" style="margin:auto 0;padding:70px 60px">
      <h2 class="disp" style="font-size:104px">Make a plan, bring a friend.</h2>
      <p style="font-size:40px;line-height:1.3;margin-top:36px;color:var(--ink-soft)">Browse all activities at casuallygenerous.com (link in bio). Did one? Tag <b style="font-family:Mono;font-weight:700;color:var(--ink)">#CasuallyGenerous</b> and we'll share it.</p>
    </div>${foot('casuallygenerous.com')}</div>`,

  // Single-slide notice (e.g. help wanted): headline, intro, a + list, and a call to action on a card.
  notice: d => `<div class="frame t-${d.tier}">
    <div style="display:flex;justify-content:space-between;align-items:start"><span class="stamp">${esc(d.stamp)}</span></div>
    <h1 class="disp" data-fit style="font-size:150px;margin:48px 0 30px">${esc(d.title)}</h1>
    ${d.body ? `<p data-fit style="font-size:44px;line-height:1.3;margin-bottom:30px">${esc(d.body)}</p>` : ''}
    ${plusList(d.items ?? [], 40)}
    ${d.cta ? `<div class="card" style="margin-top:auto;padding:36px 44px"><p class="disp" data-fit style="font-size:76px">${esc(d.cta)}</p></div>` : ''}
    ${foot(d.footRight ?? '').replace('class="foot"', 'class="foot" style="margin-top:0;padding-top:46px"')}</div>`,

  // ---------- Daily "stop scrolling" format: one quick activity, as a feed post, a story frame and reel beats ----------
  // Feed slide 1. Complete on its own (hook, act, steps) so it works even if nobody swipes.
  daily: d => `<div class="frame t-${d.tier}">
    <div style="display:flex;justify-content:space-between;align-items:start"><span class="mono" style="font-size:26px;color:var(--ink-soft)">${esc(d.series)}</span>${pager(d.page)}</div>
    ${dailyHead(d, 132)}
    ${dailyCard(d, 80, 44)}
    ${foot(d.footRight ?? 'Done it? Reply ✓').replace('class="foot"', 'class="foot" style="padding-top:44px"')}</div>`,

  // Story frame 9:16. Leaves an empty band under the card for a poll sticker added in the app.
  dailyStory: d => `<div class="frame t-${d.tier}" style="padding:250px 90px 300px">
    <span class="mono" style="font-size:28px;color:var(--ink-soft)">${esc(d.series)}</span>
    ${dailyHead(d, 160)}
    ${dailyCard(d, 96, 54)}
    <div style="height:280px;flex:none"></div>
    <div class="foot" style="margin-top:auto;padding-top:0"><b>CasuallyGenerous</b><span class="mono">Link in bio</span></div></div>`,

  // Reel beats 9:16. Text sits inside the reel safe zone (clear of the caption and the right-hand buttons).
  reelBeat: d => {
    const pad = 'padding:280px 150px 460px 90px';
    if (d.beat === 'hook') return `<div class="frame t-${d.tier}" style="${pad};background:var(--tier);color:var(--card);justify-content:center">
      <h1 class="disp" data-fit style="font-size:190px">${esc(d.hookLine)}</h1></div>`;
    if (d.beat === 'takes') return `<div class="frame t-${d.tier}" style="${pad};justify-content:center">
      <span class="mono" style="font-size:34px;color:var(--ink-soft)">${esc(d.where ?? '')}</span>
      <h1 class="disp" data-fit style="font-size:150px;margin-top:26px;text-shadow:9px 9px 0 var(--tier)">${esc(d.takesLine)}</h1></div>`;
    if (d.beat === 'title') return `<div class="frame t-${d.tier}" style="${pad};justify-content:center">
      <div class="card" style="padding:56px 54px 62px"><span class="stamp">${esc(d.tier)}</span>
      <h1 class="disp" data-fit style="font-size:110px;margin-top:34px">${esc(d.title)}</h1></div></div>`;
    if (d.beat === 'steps') return `<div class="frame t-${d.tier}" style="${pad};justify-content:center">
      <span class="mono" style="font-size:30px;color:var(--ink-soft)">${esc(d.title)}</span>
      <div style="margin-top:30px">${numbered(d.steps ?? [], 62)}</div></div>`;
    return `<div class="frame t-${d.tier}" style="${pad};justify-content:center">
      <div class="card" style="padding:60px 54px"><h1 class="disp" data-fit style="font-size:100px">${esc(d.endLine)}</h1>
      <p style="font-size:44px;line-height:1.3;margin-top:34px;color:var(--ink-soft)">Full how-to at casuallygenerous.com. Link in bio.</p></div>
      <div class="foot" style="margin-top:70px;padding-top:0"><b>CasuallyGenerous</b><span></span></div></div>`;
  },

  // ---------- Story frames 1080×1920 (content kept clear of the top/bottom app UI) ----------
  story: d => `<div class="frame t-${d.tier ?? 'Spontaneous'}" style="padding:300px 90px 380px">
    <div style="display:flex;justify-content:space-between"><span class="stamp">${esc(d.stamp)}</span><span class="pager">${esc(d.page ?? '')}</span></div>
    <h1 class="disp" data-fit style="font-size:140px;margin:auto 0 50px">${esc(d.title)}</h1>
    ${d.body ? `<p data-fit style="font-size:58px;line-height:1.3">${esc(d.body)}</p>` : ''}
    ${d.items ? `<div style="margin-top:10px">${plusList(d.items, 52)}</div>` : ''}
    ${d.tiers ? TIERS.map(([t, line]) => `<div class="card t-${t}" style="padding:30px 38px;margin-top:40px;box-shadow:14px 14px 0 var(--tier)">
      <span class="stamp" style="font-size:26px">${t}</span><p style="font-size:46px;line-height:1.28;margin-top:16px">${line}</p></div>`).join('') : ''}
    ${d.cta ? `<div class="card" style="margin-top:60px;padding:40px 44px"><p class="disp" style="font-size:58px">${esc(d.cta)}</p></div>` : ''}
    <div class="foot" style="margin-top:auto;padding-top:50px"><b>CasuallyGenerous</b><span class="mono">${esc(d.footRight ?? '')}</span></div></div>`,

  // ---------- Highlight covers — Instagram crops the centre into a small circle ----------
  cover: d => `<div class="frame t-${d.tier}" style="display:grid;place-items:center">
    <div style="width:560px;height:560px;border-radius:50%;background:var(--tier);display:grid;place-items:center">
      <svg width="300" height="300" viewBox="0 0 100 100" fill="none" stroke="#FBFAF6" stroke-width="12" stroke-linecap="square" stroke-linejoin="miter">${ICONS[d.icon]}</svg>
    </div></div>`,
};


// Shared by the daily templates
const numbered = (steps, size) => steps.map((st, i) => `<div style="display:flex;gap:26px;padding:${size * 0.5}px 0;border-top:3px solid var(--ink)">
      <span class="disp" style="font-size:${size * 1.25}px;line-height:.9;color:var(--tier);min-width:${size * 0.9}px">${i + 1}</span><p data-fit style="font-size:${size}px;line-height:1.25">${esc(st)}</p></div>`).join('');
const dailyHead = (d, size) => `<h1 class="disp" data-fit style="font-size:${size}px;margin-top:34px;text-shadow:7px 7px 0 var(--tier)">${esc(d.hookLine)}</h1>
    <p class="mono" style="font-size:28px;margin:24px 0 40px">${esc(d.takesLine)}${d.where ? ` · ${esc(d.where)}` : ''}</p>`;
const dailyCard = (d, title, step) => `<div class="card" style="margin:auto 0;padding:44px 48px 34px">
      <span class="stamp">${esc(d.tier)}</span>
      <h2 class="disp" data-fit style="font-size:${title}px;margin:24px 0 26px">${esc(d.title)}</h2>
      ${numbered(d.steps ?? [], step)}</div>`;

const TIERS = [
  ['Spontaneous', 'Do it today. Nothing to book, nothing to arrange.'],
  ['Planned', 'Needs a date in the diary and a bit of coordinating.'],
  ['Committed', 'Sign up, apply or train first. Then do it whenever it suits you.'],
];
const ICONS = {
  arrow: '<path d="M14 50h66M56 24l26 26-26 26"/>',
  check: '<path d="M16 52l22 22 46-48"/>',
  plus: '<path d="M50 14v72M14 50h72"/>',
  envelope: '<path d="M12 24h76v52H12zM20 32l30 22 30-22"/>',
};

export const SIZES = { story: [1080, 1920], cover: [1080, 1920], dailyStory: [1080, 1920], reelBeat: [1080, 1920] };
const sizeOf = kind => SIZES[kind] ?? [1080, 1350];

// Shrinks [data-fit] text until the frame stops overflowing, so long titles never get clipped.
const FIT = `<script>window.__fit=()=>{const f=document.querySelector('.frame');const els=[...document.querySelectorAll('[data-fit]')];
for(let i=0;i<30&&f.scrollHeight>f.clientHeight+1;i++)els.forEach(e=>{e.style.fontSize=(parseFloat(getComputedStyle(e).fontSize)*0.96)+'px'})};
document.fonts.ready.then(()=>window.__fit())</script>`;

export function page(kind, data, fonts) {
  const ff = `@font-face{font-family:Bri;src:url(${fonts.bri})}
@font-face{font-family:News;src:url(${fonts.news})}@font-face{font-family:News;font-style:italic;src:url(${fonts.newsItalic})}
@font-face{font-family:Mono;src:url(${fonts.mono})}@font-face{font-family:Mono;font-weight:700;src:url(${fonts.monoBold})}`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${ff}${TOKENS}</style></head><body style="width:${sizeOf(kind)[0]}px;height:${sizeOf(kind)[1]}px">${templates[kind](data)}${FIT}</body></html>`;
}
