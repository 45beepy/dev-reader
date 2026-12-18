import Parser from 'rss-parser';
import feeds from '../data/feeds.json';

const parser = new Parser({ timeout: 8000 });

export async function getLatestPosts(perFeedLimit = 5) {
  const results = await Promise.allSettled(
    feeds.map(async (source) => {
      const feed = await parser.parseURL(source.url);
      return feed.items.slice(0, perFeedLimit).map((item) => ({
        title: item.title?.trim() || 'Untitled',
        link: item.link || source.url,
        date: new Date(item.isoDate || item.pubDate || 0),
        source: source.name,
        tag: source.tag,
      }));
    })
  );

  return results
    .filter((r) => r.status === 'fulfilled')
    .flatMap((r) => r.value)
    .filter((post) => !isNaN(post.date.getTime()) && post.date.getTime() > 0)
    .sort((a, b) => b.date.getTime() - a.date.getTime());
}