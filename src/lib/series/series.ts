/** 対応シリーズ(oc-lib の目録図書館 `*-catalog-library` の書架)の一覧の 1 件。 */
export interface Series {
	/** 書架が属する oc-lib の館。URL には出さず、API を引くのに使う。 */
	libName: string;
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

/** サイト内部用の書架 API のパス(本・`/sizes`・`/pagination`)。公開 API(`/api/v1`)ではない。 */
export function seriesApiBase(libName: string, shelf: string): string {
	return `/api/series/${libName}/${shelf}`;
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
 * 書架名・館名のどれかに含まれるものを返す。空なら全件。
 */
export function filterSeries(list: Series[], query: string): Series[] {
	const terms = normalizeForSearch(query).split(/\s+/).filter(Boolean);
	if (terms.length === 0) return list;
	return list.filter((s) => {
		const haystack = normalizeForSearch(
			[s.displayName, s.displayNameKana ?? '', s.description ?? '', s.name, s.libName].join('\n')
		);
		return terms.every((term) => haystack.includes(term));
	});
}
