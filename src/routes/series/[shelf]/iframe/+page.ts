import { loadShelfViewer } from '@opencoverjp/honbaco-ui/shelf';
import { SERIES_LIB, seriesApiBase } from '#lib/series/series.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url, fetch, parent }) => {
	const { series, shelves } = await parent();
	return {
		viewer: await loadShelfViewer({
			fetch,
			url,
			libName: SERIES_LIB,
			shelf: series.name,
			shelves,
			apiBase: seriesApiBase(series.name)
		})
	};
};
