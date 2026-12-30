import { error } from '@sveltejs/kit';
import { fetchLib, listSeries } from '#lib/server/series.ts';
import { sitemap } from '#lib/server/sitemap.ts';
import { SITEMAP_BOOK_SERIES, seriesBookPath } from '#lib/series/series.ts';
import type { RequestHandler } from './$types';

/** シリーズの全冊のページ。 */
export const GET: RequestHandler = async ({ params, url }) => {
	const { shelf } = params;
	const listed =
		SITEMAP_BOOK_SERIES.includes(shelf) &&
		(await listSeries(url.origin, false)).some((s) => s.name === shelf);
	if (!listed) error(404, 'Not found');

	const { isbns } = await fetchLib(`/series/${shelf}/sizes?isbns=true`);
	if (!Array.isArray(isbns)) error(502, 'シリーズの情報を取得できませんでした。');
	return sitemap(
		(isbns as (string | null)[])
			.filter((isbn) => isbn !== null)
			.map((isbn) => ({ path: seriesBookPath(shelf, isbn) }))
	);
};
