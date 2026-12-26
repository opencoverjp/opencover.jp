import { loadShelfViewer } from '@opencoverjp/honbaco-ui/shelf';
import { seriesApiBase } from '#lib/series/series.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url, fetch, parent }) => {
	const { series, shelves } = await parent();
	return {
		viewer: await loadShelfViewer({
			fetch,
			url,
			libName: series.libName,
			shelf: series.name,
			shelves,
			apiBase: seriesApiBase(series.libName, series.name)
		})
	};
};
