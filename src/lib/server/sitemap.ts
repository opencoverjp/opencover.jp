const ORIGIN = 'https://opencover.jp';

export interface SitemapEntry {
	path: string;
	lastmod?: string;
}

function render(root: 'urlset' | 'sitemapindex', item: 'url' | 'sitemap', entries: SitemapEntry[]) {
	const items = entries
		.map(
			({ path, lastmod }) =>
				`  <${item}><loc>${ORIGIN}${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</${item}>`
		)
		.join('\n');
	const body = `<?xml version="1.0" encoding="UTF-8"?>
<${root} xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${items}
</${root}>
`;
	return new Response(body, {
		headers: {
			'Content-Type': 'application/xml; charset=utf-8',
			'Cache-Control': 'public, max-age=3600'
		}
	});
}

export const sitemap = (entries: SitemapEntry[]) => render('urlset', 'url', entries);
export const sitemapIndex = (entries: SitemapEntry[]) => render('sitemapindex', 'sitemap', entries);
