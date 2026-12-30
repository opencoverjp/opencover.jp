import { waitUntil } from 'cloudflare:workers';
import { readFilters, writeFilters } from '@opencoverjp/honbaco-ui/shelf';
import { checkSeriesName, fetchLib } from '#lib/server/series.ts';
import type { RequestHandler } from './$types';

const MAX_AGE_SECONDS = 300;

/**
 * 書架ビューア用: 全冊の背表紙の幅(表示順)と、並べ替えキー(`keys`)・子書架(`shelfNames`)。
 * `?isbns=true` なら ISBN(`isbns`)も同じ順で返す(本 1 冊のページが、前後の本と棚の位置を知るのに使う)。
 * 書架ページと中の iframe が 1 回ずつ引き、oc-lib は毎回 1 秒ほどかかるので、エッジに置く。
 */
export const GET: RequestHandler = async ({ url, params }) => {
	const shelf = checkSeriesName(params.shelf);
	const remote = new URLSearchParams({
		sort: url.searchParams.get('sort') || 'callId',
		order: url.searchParams.get('order') || 'asc'
	});
	const keyword = url.searchParams.get('keyword');
	if (keyword) remote.set('keyword', keyword);
	writeFilters(remote, readFilters(url.searchParams));
	if (url.searchParams.get('isbns') === 'true') remote.set('isbns', 'true');

	// クエリの順番をそろえたキー
	const cache = globalThis.caches?.default;
	const key = new Request(`${url.origin}/api/series/${shelf}/sizes?${remote}`);
	try {
		const hit = await cache?.match(key);
		if (hit) return hit;
	} catch {
		// キャッシュが使えなければ oc-lib から取る
	}

	const data = await fetchLib(`/series/${shelf}/sizes?${remote}`);
	const response = Response.json(
		{
			widths: data.widths ?? [],
			...(Array.isArray(data.keys) && { keys: data.keys }),
			...(Array.isArray(data.shelfNames) && { shelfNames: data.shelfNames }),
			...(Array.isArray(data.isbns) && { isbns: data.isbns })
		},
		{ headers: { 'Cache-Control': `public, max-age=${MAX_AGE_SECONDS}` } }
	);
	if (cache) waitUntil(cache.put(key, response.clone()).catch(() => {}));
	return response;
};
