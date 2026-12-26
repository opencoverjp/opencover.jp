import { readFilters, writeFilters } from '@opencoverjp/honbaco-ui/shelf';
import { checkSeriesParams, fetchLib } from '#lib/server/series.ts';
import type { RequestHandler } from './$types';

const MAX_LIMIT = 500;

function count(value: string | null, fallback: number): number {
	const n = Number(value);
	return value !== null && Number.isInteger(n) && n >= 0 ? n : fallback;
}

/** 書架ビューア用: 書架の本を `offset` から `limit` 冊。 */
export const GET: RequestHandler = async ({ url, params }) => {
	const { lib, shelf } = checkSeriesParams(params);
	const query = url.searchParams;
	const remote = new URLSearchParams({
		limit: String(Math.min(MAX_LIMIT, count(query.get('limit'), 120))),
		offset: String(count(query.get('offset'), 0)),
		sort: query.get('sort') || 'callId',
		order: query.get('order') || 'asc'
	});
	const keyword = query.get('keyword');
	if (keyword) remote.set('keyword', keyword);
	writeFilters(remote, readFilters(query));
	return Response.json(await fetchLib(`/libs/${lib}/shelf/${shelf}?${remote}`));
};
