import { findSeries } from '#lib/server/series.ts';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ params, url }) => {
	const { series, shelf } = await findSeries(url.origin, params.shelf);
	return { series, shelves: [shelf] };
};
