import { error } from '@sveltejs/kit';
import { waitUntil } from 'cloudflare:workers';
import { dev } from '$app/env';
import type { Shelf, ShelfBook } from '@opencoverjp/honbaco-ui/shelf';
import { describeShelves, type SeriesCatalog } from '#lib/series/description.ts';
import { isPublic, limitSorts, seriesBookPath, sortByReading, type Series } from '#lib/series/series.ts';
import { isStaging } from '#lib/staging.ts';
import { UPSTREAM } from './upstream';

const SHELF_NAME = /^[a-z0-9-]+$/;

const LIST_MAX_AGE_SECONDS = 300;

const CATALOG_TIMEOUT_MS = 5000;

/** oc-lib の JSON を取る。404 はそのまま 404、ほかの失敗は 502 にする。 */
export async function fetchLib(path: string, notFound = 'シリーズが見つかりませんでした。') {
	let response: Response;
	try {
		response = await fetch(`${UPSTREAM.lib}${path}`);
	} catch (e) {
		console.error('oc-lib request failed:', path, e);
		error(502, 'シリーズの情報を取得できませんでした。');
	}
	if (response.status === 404) error(404, notFound);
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

async function fetchList<T>(url: string, key: string): Promise<T[]> {
	const response = await fetch(url, { signal: AbortSignal.timeout(CATALOG_TIMEOUT_MS) });
	if (!response.ok) throw new Error(`${url} returned ${response.status}`);
	const list = (await response.json())[key];
	if (!Array.isArray(list)) throw new Error(`${url} has no ${key}`);
	return list;
}

/** 説明文の材料を取る。説明文は補助なので、取れなければ null を返してページは出す。 */
async function fetchCatalog(): Promise<SeriesCatalog | null> {
	try {
		const [series, publishers, types] = await Promise.all([
			fetchList<SeriesCatalog['series'][number]>(
				`${UPSTREAM.series}/api/v1/series?limit=1000`,
				'data'
			),
			fetchList<SeriesCatalog['publishers'][number]>(
				`${UPSTREAM.publisher}/api/v1/publishers?limit=1000`,
				'data'
			),
			fetchList<SeriesCatalog['types'][number]>(
				`${UPSTREAM.type}/api/v1/types?limit=1000`,
				'types'
			)
		]);
		return { series, publishers, types };
	} catch (e) {
		console.error('series catalog request failed:', e);
		return null;
	}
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
	const [{ series: shelves }, catalog] = await Promise.all([fetchLib('/series'), fetchCatalog()]);
	if (!Array.isArray(shelves)) error(502, 'シリーズの一覧を取得できませんでした。');
	const series = describeShelves(shelves, catalog);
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
	return { series: toSeries(shelf), shelf: limitSorts(shelf) };
}

/** oc-lib が返すシリーズの本 1 冊。 */
export interface SeriesBook extends Omit<ShelfBook, 'publisherUrl'> {
	isbn: string;
	/** 属する書架名 */
	shelfName: string;
	pages?: number | null;
	/** 出版社の目録のページ */
	publisherUrl?: string | null;
	authors?: { name: string; role?: string }[] | null;
}

/** ISBN-13 からシリーズの本を引く(シリーズの本は oc-lib の id が ISBN-13)。無ければ 404。 */
export async function findSeriesBook(isbn: string): Promise<SeriesBook> {
	return fetchLib(`/libs/series/book/${isbn}`, '本が見つかりませんでした。');
}

/** 公開中のシリーズの本なら、そのページのパス。それ以外や、調べられなかったときは null。 */
export async function findPublicBookPath(origin: string, isbn: string): Promise<string | null> {
	try {
		const { shelfName } = await findSeriesBook(isbn);
		const { series } = await findSeries(origin, shelfName);
		return isPublic(series) ? seriesBookPath(shelfName, isbn) : null;
	} catch {
		return null;
	}
}
