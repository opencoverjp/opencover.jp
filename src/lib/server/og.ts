/**
 * Shared OpenGraph image generation: delegates rendering to oc-image's
 * OgImages.shelf RPC (the OG service binding) and returns the JPEG (or a 500 on failure).
 */

/** 生成した OG 画像をキャッシュする秒数(SNS のクローラが来るたびに作り直さない) */
const OG_MAX_AGE = 60 * 60 * 24;

/** エッジのキャッシュのキーに付けるバージョン。2: 本棚と同じ見た目を既定にした / 3: oc-image の出力を JPEG にした */
const OG_CACHE_VERSION = '3';

export interface OgOptions {
	/** 背景色（#rrggbb）。省略時は oc-image の既定の色 */
	bgColor?: string;
}

export async function fetchOgImage(
	platform: App.Platform | undefined,
	isbn: string | null,
	options: OgOptions = {}
): Promise<Response> {
	// oc-image は OG を公開の HTTP ルートでは描かない。binding が無い(vite dev)ときは作れない
	const og = platform?.env?.OG;
	if (!og) return new Response('OG binding is not available', { status: 503 });
	const response = await og.shelf(isbn ?? '', options);

	if (!response.ok) {
		return new Response('Failed to generate image', { status: 500 });
	}

	const imageBuffer = await response.arrayBuffer();
	return new Response(imageBuffer, {
		status: response.status,
		headers: {
			// 形式(PNG / JPEG)は oc-image が決めるので、上流の Content-Type をそのまま返す
			'Content-Type': response.headers.get('Content-Type') ?? 'image/png',
			'Cache-Control': `public, max-age=${OG_MAX_AGE}`
		}
	});
}

/**
 * fetchOgImage をエッジのキャッシュ(Cache API)越しに呼ぶ。キーはリクエストの URL。
 * Cache API が使えない環境(開発サーバーなど)では毎回生成する。
 */
export async function cachedOgImage(
	request: Request,
	platform: App.Platform | undefined,
	generate: () => Promise<Response>
): Promise<Response> {
	const cache = platform?.caches?.default;
	if (!cache) return generate();

	// 見た目を変えたら OG_CACHE_VERSION を上げる。キーが変わるので古い画像は使われなくなる
	// クエリは捨てる(ルートは使わない)。残すと ?x=1, ?x=2 … で毎回 oc-image に作らせられる
	const keyUrl = new URL(request.url);
	keyUrl.search = '';
	keyUrl.searchParams.set('_v', OG_CACHE_VERSION);
	const key = new Request(keyUrl, { method: 'GET' });
	const hit = await cache.match(key);
	if (hit) return hit;

	const response = await generate();
	if (response.ok) {
		const put = cache.put(key, response.clone());
		if (platform?.context) platform.context.waitUntil(put);
		else await put;
	}
	return response;
}
