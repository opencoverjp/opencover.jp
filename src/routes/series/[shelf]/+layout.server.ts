import { fetchShelves, findSeries } from '#lib/server/series.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ params, url }) => {
	const series = await findSeries(url.origin, params.shelf);
	return { series, shelves: await fetchShelves(series.libName) };
};
