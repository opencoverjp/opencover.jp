import { env } from 'cloudflare:workers';

/**
 * Upstream service base URLs used by the API proxy endpoints.
 * Centralized here so the host names live in one place.
 */
export const UPSTREAM = {
	/** Bibliographic data (oc-bib) */
	bib: 'https://oc-bib.sugi2000.workers.dev',
	/** Book styling (oc-style) */
	style: 'https://oc-style.sugi2000.workers.dev',
	/** Series shelves shown at /series (oc-lib) */
	lib: 'https://oc-lib.sugi2000.workers.dev',
	/** Series, publishers and types, used to write the series descriptions */
	series: 'https://oc-series.sugi2000.workers.dev',
	publisher: 'https://oc-publisher.sugi2000.workers.dev',
	type: 'https://oc-type.sugi2000.workers.dev',
	/** Public image CDN */
	cdn: 'https://image.opencover.jp'
} as const;

/**
 * Calls oc-image (random ISBNs) through the IMAGE service binding. OG images use the OG binding (og.ts).
 * oc-image has no workers.dev URL. Without the binding (`vite dev`), it falls back
 * to the public domain, which serves the same routes.
 */
export function imageFetch(path: string, init?: RequestInit): Promise<Response> {
	const request = new Request(`${UPSTREAM.cdn}${path}`, init);
	const image = env.IMAGE;
	return image ? image.fetch(request) : fetch(request);
}
