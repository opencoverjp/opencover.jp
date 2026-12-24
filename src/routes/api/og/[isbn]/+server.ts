import type { RequestHandler } from './$types';
import { cachedOgImage, fetchOgImage } from '#lib/server/og.ts';
import { parseShelfIsbns } from '#lib/server/shelf.ts';
import { shelfColorFor } from '#lib/shelfColor.ts';

// 本棚ページの Bookshelf と同じ見た目の OG 画像
export const GET: RequestHandler = async ({ params, request }) => {
  // 背景色は本棚ページと同じく、正規化した ISBN 列から決める（1 冊ならその本の色）
  const bgColor = shelfColorFor(parseShelfIsbns(params.isbn));
  return cachedOgImage(request, () => fetchOgImage(params.isbn, { bgColor }));
};
