import { redirect } from '@sveltejs/kit';
import { loadShelfPage } from '@opencoverjp/honbaco-ui/shelf';
import { seriesApiBase, seriesPath } from '#lib/series/series.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, url, fetch, parent }) => {
	const { series, shelves } = await parent();
	const { data, redirectTo } = await loadShelfPage({
		fetch,
		url,
		libName: series.libName,
		shelf: series.name,
		shelves,
		apiBase: seriesApiBase(series.libName, series.name),
		basePath: seriesPath(series.name),
		pos: Number(params.pos) || 1
	});
	if (redirectTo) redirect(302, redirectTo);
	return data;
};
