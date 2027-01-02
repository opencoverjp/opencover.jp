import { afterEach, beforeEach, expect, it, vi } from 'vitest';

const book = vi.fn();
// cloudflare:workers はアダプタが差し替えるので vi.mock が効かない。その差し替えが読む値を置く
const env: Record<string, unknown> = {};
Object.assign(globalThis, { __sveltekit_cloudflare_platform: { env } });
const coverInfo = vi.fn();
vi.mock('./coverInfo.ts', () => ({ coverInfo }));
const fetchBindingSide = vi.fn();
vi.mock('./bindingSide.ts', () => ({ fetchBindingSide }));

const { fetchBookOgImage } = await import('./bookOg.ts');

const ISBN = '9784065020357';
const sides = [
	{ side: 'spine', images: [{ imageUrl: 'https://image.opencover.jp/spine' }] },
	{ side: 'front', images: [{ imageUrl: 'https://cover.openbd.jp/a.jpg' }, { imageUrl: 'https://image.opencover.jp/front' }] }
];

beforeEach(() => {
	env.OG = { book };
	book.mockReset().mockResolvedValue({ jpeg: new TextEncoder().encode('jpeg').buffer, complete: true });
	coverInfo.mockReset().mockImplementation(async () => Response.json(sides));
	fetchBindingSide.mockReset().mockResolvedValue('left');
	vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

it('表紙の候補と綴じ方向を渡して描き、1 日キャッシュさせる', async () => {
	const response = await fetchBookOgImage(ISBN);
	expect(book).toHaveBeenCalledWith({
		id: `isbn/${ISBN}`,
		covers: ['https://cover.openbd.jp/a.jpg', 'https://image.opencover.jp/front'],
		bindingSide: 'left',
		site: 'opencover'
	});
	expect(await response?.text()).toBe('jpeg');
	expect(response?.headers.get('Content-Type')).toBe('image/jpeg');
	expect(response?.headers.get('Cache-Control')).toBe('public, max-age=86400');
});

it('表紙が間に合わなかった画像は 5 分だけキャッシュさせる', async () => {
	book.mockResolvedValue({ jpeg: new ArrayBuffer(1), complete: false });
	expect((await fetchBookOgImage(ISBN))?.headers.get('Cache-Control')).toBe('public, max-age=300');
});

it('表紙の候補が取れなくても描くが、5 分だけキャッシュさせる', async () => {
	coverInfo.mockResolvedValue(new Response(null, { status: 502 }));
	const response = await fetchBookOgImage(ISBN);
	expect(book).toHaveBeenCalledWith(expect.objectContaining({ covers: [] }));
	expect(response?.headers.get('Cache-Control')).toBe('public, max-age=300');
});

it('背表紙が無い・描けない・binding が無いときは null', async () => {
	book.mockResolvedValueOnce(null);
	expect(await fetchBookOgImage(ISBN)).toBeNull();
	book.mockRejectedValueOnce(new Error('down'));
	expect(await fetchBookOgImage(ISBN)).toBeNull();
	env.OG = undefined;
	expect(await fetchBookOgImage(ISBN)).toBeNull();
});
