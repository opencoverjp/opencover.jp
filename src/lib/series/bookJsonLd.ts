import { seriesPath, type Series } from './series.ts';

interface JsonLdBook {
	isbn: string;
	title?: string | null;
	author?: string | null;
	authors?: { name: string; role?: string }[] | null;
	publisher?: string | null;
	year?: number | string | null;
	pages?: number | null;
}

const ORIGIN = 'https://opencover.jp';

/** 本のページの構造化データ。`<script>` にそのまま入れられる文字列で返す。 */
export function bookJsonLd(
	book: JsonLdBook,
	series: Pick<Series, 'name' | 'displayName'>,
	url: string
): string {
	const people = (book.authors ?? []).filter((a) => a?.name);
	const authors = people.filter((a) => !a.role || /著|作/.test(a.role));
	const crumbs = [
		['ホーム', `${ORIGIN}/`],
		['対応シリーズ', `${ORIGIN}/series`],
		[series.displayName, `${ORIGIN}${seriesPath(series.name)}`],
		[book.title ?? '', url]
	];
	const data = {
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'Book',
				name: book.title,
				url,
				isbn: book.isbn,
				inLanguage: 'ja',
				...(authors.length && {
					author: authors.map(({ name }) => ({ '@type': 'Person', name }))
				}),
				...(book.publisher && { publisher: { '@type': 'Organization', name: book.publisher } }),
				...(book.year && { datePublished: String(book.year) }),
				...(book.pages && { numberOfPages: book.pages }),
				isPartOf: { '@type': 'BookSeries', name: series.displayName }
			},
			{
				'@type': 'BreadcrumbList',
				itemListElement: crumbs.map(([name, item], i) => ({
					'@type': 'ListItem',
					position: i + 1,
					name,
					item
				}))
			}
		]
	};
	// 書名に `</script>` があっても閉じないように
	return JSON.stringify(data).replace(/</g, '\\u003c');
}
