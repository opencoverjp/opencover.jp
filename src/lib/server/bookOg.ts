import { env } from 'cloudflare:workers';
import { fetchBindingSide } from './bindingSide.ts';
import { coverInfo } from './coverInfo.ts';

/** 表紙まで揃った画像は 1 日(外部の書影を含むので、これより長くしない)。足りない画像はすぐ描き直す */
const MAX_AGE = 60 * 60 * 24;
const INCOMPLETE_MAX_AGE = 300;

/** 1 冊の本を 3D で描いた OG 画像(oc-image の OgImages.book)。背表紙が無い・描けないときは null */
export async function fetchBookOgImage(isbn: string): Promise<Response | null> {
	// binding が無い(vite dev)ときは作れない
	const og = env.OG;
	if (!og) return null;
	const [covers, bindingSide] = await Promise.all([frontCovers(isbn), fetchBindingSide(isbn)]);
	try {
		const image = await og.book({
			id: `isbn/${isbn}`,
			covers: covers ?? [],
			bindingSide,
			site: 'opencover'
		});
		if (!image) return null;
		const maxAge = image.complete && covers ? MAX_AGE : INCOMPLETE_MAX_AGE;
		return new Response(image.jpeg, {
			headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': `public, max-age=${maxAge}` }
		});
	} catch (e) {
		console.error('book og failed:', isbn, e);
		return null;
	}
}

/** ページと同じ順の表紙の URL。取れなければ null。使えるホストかどうかは oc-image が見る */
async function frontCovers(isbn: string): Promise<string[] | null> {
	try {
		const response = await coverInfo(isbn);
		if (!response.ok) return null;
		const sides = (await response.json()) as { side: string; images?: { imageUrl: string }[] }[];
		return sides.find((s) => s.side === 'front')?.images?.map((i) => i.imageUrl) ?? [];
	} catch (e) {
		console.error('cover candidates failed:', isbn, e);
		return null;
	}
}
