import { UPSTREAM } from './upstream.ts';

/** 背のある側(表紙から見て)。right = 右綴じ(縦書き)、left = 左綴じ(横書き) */
export type BindingSide = 'right' | 'left';

/** 書誌が遅いときに、ページの表示を待たせすぎないための上限。 */
const TIMEOUT_MS = 1500;

/**
 * 本の綴じ方向。contribute.opencover.jp で登録した値が oc-bib の書誌に付く。
 * 登録が無い本や、取れなかったときは右綴じにする(失敗しない)。
 * /api/v1/bib はブラウザに 1 日キャッシュされ、登録がすぐ反映されないので、サーバーで引く。
 */
export async function fetchBindingSide(isbn: string): Promise<BindingSide> {
	try {
		const response = await fetch(`${UPSTREAM.bib}/${isbn}`, {
			signal: AbortSignal.timeout(TIMEOUT_MS)
		});
		if (response.status === 404) return 'right';
		if (!response.ok) throw new Error(`oc-bib returned ${response.status}`);
		const bib = (await response.json()) as { bindingSide?: unknown } | null;
		return bib?.bindingSide === 'left' ? 'left' : 'right';
	} catch (e) {
		console.error('binding side failed:', isbn, e);
		return 'right';
	}
}
