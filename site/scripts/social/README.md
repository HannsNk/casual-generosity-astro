# Instagram posts

Each post is one file in [`posts/`](posts/). The YAML frontmatter holds everything on the slides, and the text below it is the caption. To change a post, edit its file. Nothing is pulled from Airtable or `activities.json` when the PNGs are rendered.

## Workflow

```sh
npm run fetch-activities                                     # 0. refresh activities.json from Airtable (the committed copy is stale)
npm run social:new -- card <activity-slug> 2026-12-01        # 1. create a post, pre-filled from the activity
npm run social:preview                                       # 2. open http://localhost:4400, edit the file, save → page reloads
npm run social -- --only=2026-12-01                          # 3. render PNGs + caption.txt into social-out/
```

The preview page has a **Render PNGs** button for each post, so you can skip step 3. It also flags anything left to fix: `TODO` placeholders, missing images, and captions over Instagram's 2,200-character or 30-hashtag limits.

`npm run social` with no `--only` renders every post. `social-out/schedule.md` always lists every post.

## Post types

`list` posts (Notes round-ups, help wanted) are written by hand: copy one of the December `*_list_*.md` files. `big` is the large number or word on each slide (defaults to 1, 2, 3…), `stamp` replaces the tier label, and `quote: true` sets `text` as an italic quote.

`social:new` supports `card`, `carousel`, `instead` and `roundup`. For a roundup, pass comma-separated slugs and a `--name`:

```sh
npm run social:new -- roundup slug-one,slug-two,slug-three 2026-12-05 --name=cold-weekend
```

| Type | Slides | Fields |
|---|---|---|
| `card` | 1 | `tier` `title` `hook` `image` |
| `carousel` | 5: cover, card, steps, why, CTA | `kicker` + `headline` (cover), `title` `hook` `image` (card), `steps` (list), `why` |
| `instead` | 1 | `x` (the plan people already have), `y` (what to add), `note` |
| `roundup` | 1 | `kicker` `title` `items` (list of `tier` + `title`) |
| `list` | cover + 1 per item + closing card (max 18 items) | `kicker` + `headline` (cover), `list` (small label on each slide), `items` (list of `title` `text`, optional `tier` `label` `stamp` `big` `quote`), `cta` (`title` `body` `footRight`), `itemFoot` |
| `notice` | 1 | `tier` `stamp` `title` `body` `items` (list of short lines) `cta` `footRight` |
| `intro` | 4 | `items` (list of `tier` `title` `hook`) |
| `stories` | frames + highlight covers | `frames`, `covers` |
| `daily` | feed 01–02, `story.png`, `reel-1…5.png` + `reel.mp4` | `tier` `title` `takes` (e.g. 5 minutes) `where` `steps` (2 to 4 short lines) `why`. Optional: `hookLine` (default "Stop scrolling."), `takesLine`, `endLine`, `series` |

### Daily posts

One file makes the whole day: a 2-slide feed post (the act with steps, then why it matters), a 9:16 story frame with room for a poll sticker, and five 9:16 reel frames stitched into a silent `reel.mp4` (needs `ffmpeg`; add the sound in Instagram).

```sh
npm run social:new -- daily slug-one,slug-two,slug-three 2026-12-21   # one post per slug, on consecutive days, 12:30
```

Steps are drafted from the activity's bullet points, so trim them to three short lines. The preview warns about dashes used as punctuation and steps over 80 characters. Pick activities that people can really do in a few minutes from where they are, and keep `takes` honest.

Every post also has `date`, `time` and `label` (used in the schedule). It can also have `tags` (extra hashtags; `#CasuallyGenerous` is always added unless the caption already has it). `tier` is `Spontaneous`, `Planned` or `Committed`, and it sets the colour.

## Images

`image` can be either:
- a URL: Pexels links get cropped to size automatically.
- a local file path relative to `posts/`, e.g. `images/park.jpg`. Put the file in `posts/images/`.

Photos fill a 3:2 box. If the crop cuts off the important part, set `imagePosition` using CSS [`object-position`](https://developer.mozilla.org/docs/Web/CSS/object-position) values: `top`, `bottom`, `center 30%`, `left center`, and so on.

## Changing the design

Slide layouts are in [`templates.mjs`](templates.mjs). The preview reloads when you save that file too.
