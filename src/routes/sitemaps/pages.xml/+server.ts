import { listSeries } from '#lib/server/series.ts';
import { sitemap } from '#lib/server/sitemap.ts';
import { seriesPath } from '#lib/series/series.ts';
import type { RequestHandler } from './$types';

// 検索エンジンに載せたいページ。/goto/ はリダイレクト、/demo/demopanel は noindex なので載せない。
// 本棚ページ(/shelf/isbn/[isbn])は ISBN の数だけあり、シリーズの本は /series の側が正規なので載せない
const paths = ['/', '/series', '/about', '/how-to-use', '/faq', '/terms', '/contact'];

export const GET: RequestHandler = async ({ url }) => {
	const series = await listSeries(url.origin, false);
	return sitemap([
		...paths.map((path) => ({ path })),
		...series.map((s) => ({
			path: seriesPath(s.name),
			lastmod: s.updatedAt?.match(/^\d{4}-\d{2}-\d{2}/)?.[0]
		}))
	]);
};
