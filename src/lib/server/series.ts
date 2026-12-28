import { error } from '@sveltejs/kit';
import { waitUntil } from 'cloudflare:workers';
import { dev } from '$app/env';
import type { Shelf } from '@opencoverjp/honbaco-ui/shelf';
import { isPublic, sortByReading, type Series } from '#lib/series/series.ts';
import { isStaging } from '#lib/staging.ts';
import { UPSTREAM } from './upstream';

const SHELF_NAME = /^[a-z0-9-]+$/;

const LIST_MAX_AGE_SECONDS = 300;

/** oc-lib の JSON を取る。404 はそのまま 404、ほかの失敗は 502 にする。 */
export async function fetchLib(path: string) {
	let response: Response;
	try {
		response = await fetch(`${UPSTREAM.lib}${path}`);
	} catch (e) {
		console.error('oc-lib request failed:', path, e);
		error(502, 'シリーズの情報を取得できませんでした。');
	}
	if (response.status === 404) error(404, 'シリーズが見つかりませんでした。');
	if (!response.ok) {
		console.error(`oc-lib returned ${response.status} for ${path}`);
		error(502, 'シリーズの情報を取得できませんでした。');
	}
	return response.json();
}

/** `/api/series/[shelf]` の引数を確かめ、oc-lib のパスに使える形で返す。 */
export function checkSeriesName(shelf: string): string {
	if (!SHELF_NAME.test(shelf)) error(404, 'シリーズが見つかりませんでした。');
	return shelf;
}

function str(value: unknown): string | undefined {
	return typeof value === 'string' && value ? value : undefined;
}

function toSeries(s: Shelf): Series {
	return {
		name: s.name,
		displayName: s.displayName || s.name,
		displayNameKana: str(s.displayNameKana),
		description: str(s.description),
		count: s.count ?? 0,
		visibility: str(s.visibility),
		updatedAt: str(s.updatedAt)
	};
}

/** 全シリーズの書架(色や寸法を含む。非公開も含む)。冊数を数えるのが重いので、エッジに 5 分置く。 */
async function loadShelves(origin: string): Promise<Shelf[]> {
	const cache = globalThis.caches?.default;
	const key = new Request(`${origin}/__cache/series-shelves`);
	try {
		const hit = await cache?.match(key);
		if (hit) return await hit.json();
	} catch {
		// キャッシュが使えなければ oc-lib から取る
	}
	const { series } = await fetchLib('/series');
	if (!Array.isArray(series)) error(502, 'シリーズの一覧を取得できませんでした。');
	if (cache) {
		const response = Response.json(series, {
			headers: { 'Cache-Control': `public, max-age=${LIST_MAX_AGE_SECONDS}` }
		});
		waitUntil(cache.put(key, response).catch(() => {}));
	}
	return series;
}

/** 一覧に出すシリーズ。非公開のものは開発サーバーとステージングでだけ出す。 */
export async function listSeries(
	origin: string,
	includeUnlisted = dev || isStaging
): Promise<Series[]> {
	const series = sortByReading((await loadShelves(origin)).map(toSeries));
	return includeUnlisted ? series : series.filter(isPublic);
}

/** 書架名からシリーズとその書架を引く。非公開のものも URL を知っていれば開ける。 */
export async function findSeries(
	origin: string,
	name: string
): Promise<{ series: Series; shelf: Shelf }> {
	const shelf = (await loadShelves(origin)).find((s) => s.name === name);
	if (!shelf) error(404, 'シリーズが見つかりませんでした。');
	return { series: toSeries(shelf), shelf };
}
