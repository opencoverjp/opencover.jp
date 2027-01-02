import { expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ env: {}, waitUntil: () => {} }));
const fetchBookOgImage = vi.fn();
vi.mock('#lib/server/bookOg.ts', () => ({ fetchBookOgImage }));
const { GET } = await import('./+server.ts');

const call = (isbn: string) =>
	GET({ params: { isbn }, request: new Request(`https://opencover.jp/api/og/book/${isbn}`) } as never) as Promise<Response>;

it('描いた画像を返す', async () => {
	fetchBookOgImage.mockResolvedValueOnce(new Response('jpeg'));
	expect(await (await call('978-4-06-502035-7')).text()).toBe('jpeg');
	expect(fetchBookOgImage).toHaveBeenCalledWith('9784065020357');
});

it('描けなければ本棚の画像へ転送する', async () => {
	fetchBookOgImage.mockResolvedValueOnce(null);
	const response = await call('9784065020357');
	expect(response.status).toBe(302);
	expect(response.headers.get('Location')).toBe('/api/og/9784065020357');
	expect(response.headers.get('Cache-Control')).toBe('public, max-age=300');
});

it('正しくない ISBN は 404', async () => {
	fetchBookOgImage.mockClear();
	expect((await call('9784065020350')).status).toBe(404);
	expect(fetchBookOgImage).not.toHaveBeenCalled();
});
