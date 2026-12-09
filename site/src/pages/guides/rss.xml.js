// RSS feed of the guides, at /guides/rss.xml. Lets feed readers follow new
// guides, and is what an RSS-to-email tool would read if that's ever wanted.
import rss from '@astrojs/rss';
import { getPublishedNotes } from '../../lib/notes.js';

export async function GET(context) {
  const posts = await getPublishedNotes();
  const base = import.meta.env.BASE_URL;
  return rss({
    title: 'CasuallyGenerous guides',
    description: 'Doing a little good rarely takes a lot. Next time you make plans, add something generous to them.',
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      link: `${base}guides/${post.id}.html`,
    })),
    customData: '<language>en-gb</language>',
  });
}
