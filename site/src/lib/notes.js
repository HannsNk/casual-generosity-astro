// Notes dated in the future stay hidden until a build runs on or after
// their date. Lets a post be merged early and go live on its own day
// (the deploy workflow also rebuilds daily, see .github/workflows/deploy.yml).
// To preview scheduled notes locally: PREVIEW_FUTURE_NOTES=1 npm run dev
import { getCollection } from 'astro:content';

export async function getPublishedNotes() {
  const now = process.env.PREVIEW_FUTURE_NOTES ? Infinity : Date.now();
  return (await getCollection('notes'))
    .filter((post) => post.data.date.valueOf() <= now)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}
