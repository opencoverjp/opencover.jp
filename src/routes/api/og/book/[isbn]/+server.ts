import type { RequestHandler } from './$types';
import isbn3 from 'isbn3';
import { fetchBookOgImage } from '#lib/server/bookOg.ts';
import { cachedOgImage } from '#lib/server/og.ts';

// 本のページの OG 画像(3D の本)。描けない本は、背表紙だけの本棚の画像にする
export const GET: RequestHandler = async ({ params, request }) => {
  const parsed = isbn3.parse(params.isbn);
  if (!parsed?.isValid || !parsed.isbn13) return new Response('Not Found', { status: 404 });
  const isbn = parsed.isbn13;
  return cachedOgImage(
    request,
    async () =>
      (await fetchBookOgImage(isbn)) ??
      new Response(null, {
        status: 302,
        headers: { Location: `/api/og/${isbn}`, 'Cache-Control': 'public, max-age=300' }
      })
  );
};
