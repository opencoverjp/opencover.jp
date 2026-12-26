import { error } from '@sveltejs/kit';
import { waitUntil } from 'cloudflare:workers';
import { dev } from '$app/env';
import type { Shelf } from '@opencoverjp/honbaco-ui/shelf';
import { isPublic, sortByReading, type Series } from '#lib/series/series.ts';
import { UPSTREAM } from './upstream';

/** 目録図書館(出版社の目録から作った館)の名前。oc-lib の図書館や青空文庫は対象にしない。 */
const CATALOG_LIBRARY = /^[a-z0-9-]+-catalog-library$/;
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

/** 館の書架の一覧(色や寸法を含む)。 */
export async function fetchShelves(libName: string): Promise<Shelf[]> {
	const { shelves } = await fetchLib(`/libs/${libName}/shelves`);
	if (!Array.isArray(shelves)) error(502, 'シリーズの情報を取得できませんでした。');
	return shelves;
}

/** `/api/series/[lib]/[shelf]` の引数を確かめ、oc-lib のパスに使える形で返す。 */
export function checkSeriesParams({ lib, shelf }: { lib: string; shelf: string }) {
	if (!CATALOG_LIBRARY.test(lib) || !SHELF_NAME.test(shelf)) {
		error(404, 'シリーズが見つかりませんでした。');
	}
	return { lib, shelf };
}

interface SeriesIndex {
	series: Series[];
	/** 取れなかった館があれば false。このときは「無い」と言い切れない。 */
	complete: boolean;
}

async function buildIndex(): Promise<SeriesIndex> {
	const { libraries } = await fetchLib('/libs');
	if (!Array.isArray(libraries)) error(502, 'シリーズの一覧を取得できませんでした。');
	const names = (libraries as { name?: unknown }[])
		.map((l) => l.name)
		.filter((n): n is string => typeof n === 'string' && CATALOG_LIBRARY.test(n));

	const lists = await Promise.all(
		names.map(async (libName) => {
			try {
				return { libName, shelves: await fetchShelves(libName) };
			} catch (e) {
				// 1 館が落ちていても、ほかの館は出す
				console.error(`Could not load shelves of '${libName}'`, e);
				return { libName, shelves: null };
			}
		})
	);

	const byName = new Map<string, Series>();
	for (const { libName, shelves } of lists) {
		for (const s of shelves ?? []) {
			// 館の書架をまとめた書架(`iwanami-all` など)はシリーズではない
			if (s.name.endsWith('-all')) continue;
			const existing = byName.get(s.name);
			if (existing) {
				// URL は書架名だけなので、重なると後のものは開けない
				console.error(`Shelf '${s.name}' is in both '${existing.libName}' and '${libName}'`);
				continue;
			}
			byName.set(s.name, {
				libName,
				name: s.name,
				displayName: s.displayName || s.name,
				displayNameKana: str(s.displayNameKana),
				description: str(s.description),
				count: s.count ?? 0,
				visibility: str(s.visibility),
				updatedAt: str(s.updatedAt)
			});
		}
	}
	return {
		series: sortByReading([...byName.values()]),
		complete: lists.every((l) => l.shelves !== null)
	};
}

function str(value: unknown): string | undefined {
	return typeof value === 'string' && value ? value : undefined;
}

/** 全シリーズ(非公開も含む)。館の数だけ oc-lib を引くので、エッジに 5 分置く。 */
async function loadIndex(origin: string): Promise<SeriesIndex> {
	const cache = globalThis.caches?.default;
	const key = new Request(`${origin}/__cache/series-index`);
	try {
		const hit = await cache?.match(key);
		if (hit) return await hit.json();
	} catch {
		// キャッシュが使えなければ oc-lib から取る
	}
	const index = await buildIndex();
	if (cache && index.complete) {
		const response = Response.json(index, {
			headers: { 'Cache-Control': `public, max-age=${LIST_MAX_AGE_SECONDS}` }
		});
		waitUntil(cache.put(key, response).catch(() => {}));
	}
	return index;
}

/** 一覧に出すシリーズ。非公開のものは開発サーバーでだけ出す。 */
export async function listSeries(origin: string, includeUnlisted = dev): Promise<Series[]> {
	const { series } = await loadIndex(origin);
	return includeUnlisted ? series : series.filter(isPublic);
}

/** 書架名からシリーズを引く。非公開のものも URL を知っていれば開ける。 */
export async function findSeries(origin: string, shelf: string): Promise<Series> {
	const { series, complete } = await loadIndex(origin);
	const found = series.find((s) => s.name === shelf);
	if (found) return found;
	if (!complete) error(502, 'シリーズの情報を取得できませんでした。');
	error(404, 'シリーズが見つかりませんでした。');
}
