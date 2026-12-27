import { error } from '@sveltejs/kit';
import { fetchLib, listSeries } from '#lib/server/series.ts';
import { pickRandomRanges } from '#lib/series/series.ts';
import type { RequestHandler } from './$types';

/** 本を取り出す位置の数と、1 か所から取る冊数。oc-lib は 1 回 1 秒ほどかかるので並列に引く。 */
const RANGES = 10;
const BOOKS_PER_RANGE = 5;

/** トップページのデモ用: 対応シリーズ(冊数表示と同じ範囲)の本の ISBN をランダムに最大 50 件。 */
export const GET: RequestHandler = async ({ url }) => {
	const ranges = pickRandomRanges(await listSeries(url.origin), RANGES, BOOKS_PER_RANGE);
	const results = await Promise.allSettled(
		ranges.map(({ series, offset }) =>
			fetchLib(
				`/libs/${series.libName}/shelves/${series.name}?limit=${BOOKS_PER_RANGE}&offset=${offset}&sort=callId&order=asc`
			)
		)
	);

	const isbns = new Set<string>();
	for (const result of results) {
		// 一部が失敗しても、取れた分だけ返す
		if (result.status === 'rejected') continue;
		for (const { isbn } of (result.value.books ?? []) as { isbn?: unknown }[]) {
			if (typeof isbn === 'string' && /^97[89]\d{10}$/.test(isbn)) isbns.add(isbn);
		}
	}
	if (isbns.size === 0) error(502, 'ISBNを取得できませんでした。');

	// 同じ位置から取った本(同じ著者など)が続かないように混ぜる
	const shuffled = [...isbns];
	for (let i = shuffled.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
	}
	return Response.json({ isbns: shuffled }, { headers: { 'Cache-Control': 'no-store' } });
};
