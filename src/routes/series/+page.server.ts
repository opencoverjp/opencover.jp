import { listSeries } from '#lib/server/series.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => ({ series: await listSeries(url.origin) });
