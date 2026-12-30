import { listSeries } from '#lib/server/series.ts';
import { sitemapIndex } from '#lib/server/sitemap.ts';
import { SITEMAP_BOOK_SERIES } from '#lib/series/series.ts';
import type { RequestHandler } from './$types';

/** サイトマップの索引。本のページは数が多いので、シリーズごとに分ける(1 ファイル 5 万 URL まで)。 */
export const GET: RequestHandler = async ({ url }) => {
	const series = await listSeries(url.origin, false);
	return sitemapIndex([
		{ path: '/sitemaps/pages.xml' },
		...series
			.filter((s) => SITEMAP_BOOK_SERIES.includes(s.name))
			.map((s) => ({ path: `/sitemaps/series-${s.name}.xml` }))
	]);
};
