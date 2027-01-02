import { error, redirect } from '@sveltejs/kit';
import isbn3 from 'isbn3';
import { bookHash, locateBook } from '@opencoverjp/honbaco-ui/shelf';
import { bookJsonLd } from '#lib/series/bookJsonLd.ts';
import {
	isPublic,
	SERIES_LIB,
	seriesApiBase,
	seriesBookPath,
	seriesPath
} from '#lib/series/series.ts';
import { fetchBindingSide } from '#lib/server/bindingSide.ts';
import { fetchLib, findSeriesBook, type SeriesBook } from '#lib/server/series.ts';
import type { PageServerLoad } from './$types';

/** 「近くの本」に、前と後ろへそれぞれ何冊出すか。 */
const NEIGHBORS = 6;

export const load: PageServerLoad = async ({ params, parent, fetch }) => {
	const parsed = isbn3.parse(params.isbn);
	const isbn = parsed?.isValid ? parsed.isbn13 : undefined;
	if (!isbn) error(404, '本が見つかりませんでした。');
	if (isbn !== params.isbn) redirect(301, seriesBookPath(params.shelf, isbn));

	const { series, shelves } = await parent();

	/** 書架での位置と、近くの本。補助なので、取れなければ本だけのページにする。 */
	async function loadPlace() {
		const place = await locateBook({
			fetch,
			libName: SERIES_LIB,
			shelf: series.name,
			shelves,
			apiBase: seriesApiBase(series.name),
			isbn: isbn!
		});
		if (!place) return null;
		const offset = Math.max(0, place.index - NEIGHBORS);
		const query = new URLSearchParams({
			limit: String(place.index - offset + 1 + NEIGHBORS),
			offset: String(offset),
			sort: place.sort,
			order: place.order
		});
		const { books } = (await fetchLib(`/series/${series.name}?${query}`)) as {
			books: SeriesBook[];
		};
		return {
			pos: place.pos,
			neighbors: books
				.filter((b) => b.isbn && b.isbn !== isbn)
				.map((b) => ({
					isbn: b.isbn,
					title: b.title ?? '',
					author: b.author ?? '',
					binding: b.binding ?? null,
					bindingSide: b.bindingSide ?? null
				}))
		};
	}

	const [book, place, bindingSide] = await Promise.all([
		findSeriesBook(isbn),
		loadPlace().catch((e) => {
			console.error('book place failed:', series.name, isbn, e);
			return null;
		}),
		fetchBindingSide(isbn)
	]);
	if (book.shelfName !== series.name) redirect(301, seriesBookPath(book.shelfName, isbn));

	const path = seriesBookPath(series.name, isbn);
	const facts = [
		book.author,
		book.publisher,
		book.year && `${book.year}年`,
		book.pages && `${book.pages}ページ`
	].filter(Boolean);
	const url = `https://opencover.jp${path}`;
	return {
		book: {
			isbn,
			title: book.title ?? '',
			subtitle: book.subtitle ?? '',
			author: book.author ?? '',
			publisher: book.publisher ?? '',
			// 出版社の目録は http(s) のものだけリンクにする
			publisherUrl: /^https?:\/\//.test(book.publisherUrl ?? '') ? book.publisherUrl! : null,
			year: book.year ?? null,
			pages: book.pages ?? null,
			binding: book.binding ?? null
		},
		bindingSide,
		place,
		// 棚の位置が分かれば、その棚でこの本の詳細を開く
		shelfHref: place
			? `${seriesPath(series.name)}${place.pos > 1 ? `/${place.pos}` : ''}${bookHash(isbn)}`
			: seriesPath(series.name),
		indexable: isPublic(series),
		meta: {
			title: `『${book.title}』(${series.displayName}) | opencover`,
			description: `${series.displayName}『${book.title}』${facts.length ? `(${facts.join('、')})` : ''}の背表紙と書誌情報です。書架で近くに並ぶ本も見られます。`,
			url,
			image: `https://opencover.jp/api/og/book/${isbn}`
		},
		jsonLd: bookJsonLd(book, series, url)
	};
};
