import { demoIsbns } from '#lib/demoIsbns.ts';
import { listSeries } from '#lib/server/series.ts';
import { seriesPath } from '#lib/series/series.ts';
import type { RequestHandler } from './$types';

const origin = 'https://opencover.jp';

// 検索エンジンに載せたいページ。/goto/ はリダイレクト、/demo/demopanel は noindex なので載せない。
// 本棚ページ(/shelf/isbn/[isbn])は ISBN の数だけあり列挙できないので、デモの本だけ載せる
const paths = ['/', '/series', '/about', '/how-to-use', '/faq', '/terms', '/contact', ...demoIsbns.map((isbn) => `/shelf/isbn/${isbn}`)];

export const GET: RequestHandler = async ({ url }) => {
	const series = await listSeries(url.origin, false);
	const entries: { path: string; lastmod?: string }[] = [
		...paths.map((path) => ({ path })),
		...series.map((s) => ({
			path: seriesPath(s.name),
			lastmod: s.updatedAt?.match(/^\d{4}-\d{2}-\d{2}/)?.[0]
		}))
	];
	const urls = entries
		.map(({ path, lastmod }) => `  <url><loc>${origin}${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`)
		.join('\n');
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
	return new Response(body, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
};
