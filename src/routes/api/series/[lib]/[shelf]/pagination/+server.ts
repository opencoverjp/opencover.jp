import { readFilters, writeFilters } from '@opencoverjp/honbaco-ui/shelf';
import { checkSeriesParams, fetchLib } from '#lib/server/series.ts';
import type { RequestHandler } from './$types';

/** 書架ビューア用: 件数だけ。`/sizes` が失敗したときの代わりに使う。 */
export const GET: RequestHandler = async ({ url, params }) => {
	const { lib, shelf } = checkSeriesParams(params);
	const remote = new URLSearchParams({ limit: '1', offset: '0' });
	const keyword = url.searchParams.get('keyword');
	if (keyword) remote.set('keyword', keyword);
	writeFilters(remote, readFilters(url.searchParams));
	const data = await fetchLib(`/libs/${lib}/shelf/${shelf}?${remote}`);
	return Response.json({ pagination: data.pagination });
};
