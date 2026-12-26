import { listSeries } from '#lib/server/series.ts';
import type { Series } from '#lib/series/series.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	try {
		return { series: await listSeries(url.origin) };
	} catch (e) {
		// 一覧が取れなくてもトップページは出す(対応シリーズの欄だけ省く)
		console.error('Could not load the series list for the home page', e);
		return { series: [] as Series[] };
	}
};
