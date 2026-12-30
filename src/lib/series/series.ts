/** oc-lib でシリーズの本が属する libName。honbaco-ui が仕切りの付け方を決めるのに使う。 */
export const SERIES_LIB = 'series';

/** 対応シリーズ(oc-lib の `/series`)の一覧の 1 件。 */
export interface Series {
	name: string;
	displayName: string;
	/** ひらがなの読み。一覧はこの順に並べる。 */
	displayNameKana?: string;
	description?: string;
	count: number;
	visibility?: string;
	/** oc-lib の `updatedAt`(例 `2026-05-02 09:13:47`、UTC)。 */
	updatedAt?: string;
}

/** 書架ページのパス。ビューアは `{path}/iframe`。 */
export function seriesPath(shelf: string): string {
	return `/series/${shelf}`;
}

/** シリーズの本 1 冊のページ。書架で本の詳細を開いている間も、この URL になる。 */
export function seriesBookPath(shelf: string, isbn: string): string {
	return `${seriesPath(shelf)}/isbn/${isbn}`;
}

/** 本 1 冊のページをサイトマップに載せるシリーズ。検索への登録状況を見ながら増やす。 */
export const SITEMAP_BOOK_SERIES: readonly string[] = [
	'iwanami-bunko',
	'bluebacks',
	'kobunsha-koten-shinyaku-bunko'
];

/** サイト内部用の書架 API のパス(本・`/sizes`・`/pagination`)。公開 API(`/api/v1`)ではない。 */
export function seriesApiBase(shelf: string): string {
	return `/api/series/${shelf}`;
}

export function isPublic(series: Pick<Series, 'visibility'>): boolean {
	return !series.visibility || series.visibility === 'public';
}

const kanaCollator = new Intl.Collator('ja');

export function sortByReading(list: Series[]): Series[] {
	const reading = (s: Series) => s.displayNameKana || s.displayName;
	return [...list].sort((a, b) => kanaCollator.compare(reading(a), reading(b)));
}

/** 全角・半角、大文字・小文字、カタカナ・ひらがなの違いをなくす。 */
function normalizeForSearch(text: string): string {
	return text
		.normalize('NFKC')
		.toLowerCase()
		.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
}

/**
 * 検索語に合うシリーズ。語は空白(全角も)で区切り、すべての語が名前・読み・説明・
 * 書架名のどれかに含まれるものを返す。空なら全件。
 */
export function filterSeries(list: Series[], query: string): Series[] {
	const terms = normalizeForSearch(query).split(/\s+/).filter(Boolean);
	if (terms.length === 0) return list;
	return list.filter((s) => {
		const haystack = normalizeForSearch(
			[s.displayName, s.displayNameKana ?? '', s.description ?? '', s.name].join('\n')
		);
		return terms.every((term) => haystack.includes(term));
	});
}

/** 全シリーズの合計冊数を千冊未満で切り捨てた表示用の文字列(例: `90,000`)。 */
export function approxBookCount(series: Series[]): string {
	const total = series.reduce((n, s) => n + s.count, 0);
	return (Math.floor(total / 1000) * 1000).toLocaleString('ja-JP');
}

/**
 * 全シリーズの本を通しで並べたとみなし、ランダムな位置を `n` か所選ぶ(冊数の多いシリーズほど選ばれやすい)。
 * `offset` は、そこから `size` 冊取っても書架の末尾を越えないようにする。
 */
export function pickRandomRanges(
	list: Series[],
	n: number,
	size: number,
	random: () => number = Math.random
): { series: Series; offset: number }[] {
	const total = list.reduce((sum, s) => sum + s.count, 0);
	if (total === 0) return [];
	return Array.from({ length: n }, () => {
		let position = Math.floor(random() * total);
		const series = list.find((s) => {
			if (position < s.count) return true;
			position -= s.count;
			return false;
		})!;
		return { series, offset: Math.max(0, Math.min(position, series.count - size)) };
	});
}

/** 請求記号順を出さない書架。oc-lib は番号のある書架すべてに出すので、ここで外す。 */
const WITHOUT_CALL_ID_SORT = new Set(['chikuma-primer-shinsho']);

/** 書架で選べる並べ替えを絞る。請求記号順を外した書架は、残りの先頭(発行年順)が初期の並びになる。 */
export function limitSorts<T extends { name: string; sorts?: string[] }>(shelf: T): T {
	if (!WITHOUT_CALL_ID_SORT.has(shelf.name) || !shelf.sorts) return shelf;
	return { ...shelf, sorts: shelf.sorts.filter((s) => s !== 'callId') };
}
