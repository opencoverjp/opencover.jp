import { demoIsbns } from '#lib/demoIsbns.ts';

// ビルド時に静的ファイルとして書き出す(リクエストごとに Worker を動かさない)
export const prerender = true;

const origin = 'https://opencover.jp';

// 検索エンジンに載せたいページ。/goto/ はリダイレクト、/demo/demopanel は noindex なので載せない。
// 本棚ページ(/shelf/isbn/[isbn])は ISBN の数だけあり列挙できないので、デモの本だけ載せる
const paths = ['/', '/about', '/how-to-use', '/faq', '/terms', '/contact', ...demoIsbns.map((isbn) => `/shelf/isbn/${isbn}`)];

export function GET() {
	const urls = paths.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join('\n');
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
	return new Response(body, {
		headers: { 'Content-Type': 'application/xml; charset=utf-8' }
	});
}
