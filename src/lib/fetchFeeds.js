import Parser from 'rss-parser';
import feeds from '../data/feeds.json';

const parser = new Parser({ timeout: 8000 });

export async function getGroupedPosts(perFeedLimit = 5) {
  const results = await Promise.allSettled(
    feeds.map(async (source) => {
      const feed = await parser.parseURL(source.url);
      const posts = feed.items
        .slice(0, perFeedLimit)
        .map((item) => ({
          title: item.title?.trim() || 'Untitled',
          link: item.link || source.url,
          date: new Date(item.isoDate || item.pubDate || 0),
        }))
        .filter((post) => !isNaN(post.date.getTime()) && post.date.getTime() > 0)
        .sort((a, b) => b.date.getTime() - a.date.getTime());

      if (posts.length === 0) return null;

      return {
        source: source.name,
        tag: source.tag,
        color: source.color || null,
        latest: posts[0],
        more: posts.slice(1),
      };
    })
  );

  return results
    .filter((r) => r.status === 'fulfilled' && r.value !== null)
    .map((r) => r.value)
    .sort((a, b) => b.latest.date.getTime() - a.latest.date.getTime());
}