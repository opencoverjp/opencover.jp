import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { dev } from '$app/env';
import { isStaging } from '#lib/staging.ts';

// 書架ビューア(/series/*/iframe)を埋め込んでよい親ページ。lib.honbaco.com の本番と同じ。
// https://*.honbaco.com は honbaco.com を含まないので別に書く。
const FRAME_ANCESTORS =
	"'self' https://honbaco.com https://*.honbaco.com http://localhost:* https://localhost:*";

export const handle: Handle = async (input) => {
	const response = await handleShelfViewer(input);
	if (!isStaging) return response;
	// ステージングは検索に載せない。キャッシュから返した応答などはヘッダーを
	// 変更できないので、作り直してから付ける
	const copy = new Response(response.body, response);
	copy.headers.set('x-robots-tag', 'noindex, nofollow');
	return copy;
};

const handleShelfViewer: Handle = async ({ event, resolve }) => {
	const { pathname, search } = event.url;
	if (!/^\/series\/[^/]+\/iframe$/.test(pathname)) return resolve(event);

	// iframe の中以外で開いたら書架ページへ。Sec-Fetch-Dest を送らない古いブラウザや
	// 平文 HTTP では判別できないので、そのまま表示する(埋め込みの可否は CSP が守る)。
	const dest = event.request.headers.get('sec-fetch-dest');
	if (!dev && dest !== null && dest !== 'iframe') {
		redirect(307, pathname.slice(0, -'/iframe'.length) + search);
	}

	const response = await resolve(event);
	// SvelteKit の csp(vite.config.js)が付けたヘッダーに足す
	const csp = response.headers.get('content-security-policy');
	const ancestors = `frame-ancestors ${FRAME_ANCESTORS}`;
	response.headers.set('content-security-policy', csp ? `${csp}; ${ancestors}` : ancestors);
	return response;
};
