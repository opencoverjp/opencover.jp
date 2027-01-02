import { error, redirect } from '@sveltejs/kit';
import { shelfColorFor } from '#lib/shelfColor.ts';
import { parseShelfIsbns } from '#lib/server/shelf.ts';
import { findPublicBookPath } from '#lib/server/series.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ fetch, params, url }) => {
  // 正規化（ISBN-13）・重複除去・件数制限
  const isbns = parseShelfIsbns(params.isbn);

  if (isbns.length === 0) {
    error(404, 'Not found');
  }

  // 正規URL（ISBN-13・ハイフンなし・重複なし・上限内）以外で来たら恒久リダイレクト。
  // 書誌取得の成否に左右されないよう、取得前のISBNリストから決める。
  const canonicalPath = isbns.join(',');
  if (params.isbn !== canonicalPath) {
    redirect(301, `/shelf/isbn/${canonicalPath}${url.search}`);
  }

  // 対応シリーズの本 1 冊なら、検索エンジンにはシリーズ側のページを正規とする
  const seriesBookPath =
    isbns.length === 1 ? findPublicBookPath(url.origin, isbns[0]) : Promise.resolve(null);

  const results = await Promise.all(
    isbns.map(async (isbn) => {
      const response = await fetch(`/api/v1/bib/${isbn}`);
      if (!response.ok) return null;
      const book = await response.json();
      return book ? { book, isbn, displaySides: ['spine'] } : null;
    })
  );
  // 取得できなかった本は除外して、取得できた本だけで本棚を作る
  const books = results.filter((b) => b !== null);

  if (books.length === 0) {
    error(404, 'Not found');
  }

  const isSingleBook = books.length === 1;
  const firstTitle = books[0].book?.title;
  const title = isSingleBook
    ? `『${firstTitle}』の本棚`
    : `『${firstTitle}』など${books.length}冊の本棚`;

  return {
    books,
    // トップページの DemoPanel と同じ黄みがかったグレー
    bgColor: shelfColorFor(isbns),
    isSingleBook,
    title,
    meta: {
      title: `${title} – opencover`,
      description: `opencoverの${title}です。あなたの本棚を作りましょう。`,
      // 1 冊なら本のページと同じ 3D の本、複数なら本棚
      image: `https://opencover.jp/api/og/${isbns.length === 1 ? 'book/' : ''}${canonicalPath}`,
      /** 共有に使う、この本棚の URL */
      url: `https://opencover.jp/shelf/isbn/${canonicalPath}`,
      canonical: `https://opencover.jp${(await seriesBookPath) ?? `/shelf/isbn/${canonicalPath}`}`,
      type: 'article'
    }
  };
};
