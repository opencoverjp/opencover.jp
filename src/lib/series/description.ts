import { seriesDescription } from '@opencoverjp/honbaco-ui/series';
import type { Shelf } from '@opencoverjp/honbaco-ui/shelf';

interface Named {
	id: number;
	name: string;
	name_ja?: string | null;
}

/** 説明文の材料(oc-series・oc-publisher・oc-type の一覧)。 */
export interface SeriesCatalog {
	series: {
		name: string;
		publisher_id?: number | null;
		type_id?: number | null;
		established_year?: number | null;
		ended_year?: number | null;
	}[];
	publishers: Named[];
	types: Named[];
}

/**
 * 書架の説明文を、同じ名前のシリーズの情報から作ったものに差し替える。名前と読みは書架のものを使う。
 * シリーズが見つからない書架と、材料が取れなかったとき(`catalog` が null)は既定の説明文にする。
 */
export function describeShelves(shelves: Shelf[], catalog: SeriesCatalog | null): Shelf[] {
	const series = new Map(catalog?.series.map((s) => [s.name, s]));
	const nameOf = (list: Named[] | undefined, id: number | null | undefined) => {
		const item = list?.find((i) => i.id === id);
		return item?.name_ja || item?.name;
	};
	return shelves.map((shelf) => {
		const name = shelf.displayName || shelf.name;
		const s = series.get(shelf.name);
		if (!s) return { ...shelf, description: `${name}を収めています。` };
		return {
			...shelf,
			description: seriesDescription({
				name,
				kana: typeof shelf.displayNameKana === 'string' ? shelf.displayNameKana : null,
				publisher: nameOf(catalog?.publishers, s.publisher_id),
				type: nameOf(catalog?.types, s.type_id),
				establishedYear: s.established_year,
				endedYear: s.ended_year
			})
		};
	});
}
