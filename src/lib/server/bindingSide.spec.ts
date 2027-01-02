import { afterEach, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ env: {} }));

const { fetchBindingSide } = await import('./bindingSide.ts');

const ISBN = '9784873115658';

function respond(body: unknown, status = 200) {
	const fetchMock = vi.fn(async () => Response.json(body, { status }));
	vi.stubGlobal('fetch', fetchMock);
	return fetchMock;
}

afterEach(() => {
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});

it('書誌の綴じ方向を返す', async () => {
	const fetchMock = respond({ isbn: ISBN, bindingSide: 'left' });
	expect(await fetchBindingSide(ISBN)).toBe('left');
	expect(fetchMock.mock.calls[0]).toEqual([
		`https://oc-bib.sugi2000.workers.dev/${ISBN}`,
		{ signal: expect.any(AbortSignal) }
	]);
});

it('登録が無い本と、知らない値は右綴じにする', async () => {
	respond({ isbn: ISBN });
	expect(await fetchBindingSide(ISBN)).toBe('right');
	respond({ isbn: ISBN, bindingSide: 'top' });
	expect(await fetchBindingSide(ISBN)).toBe('right');
});

it('書誌が取れなくても失敗せず、右綴じにする', async () => {
	vi.spyOn(console, 'error').mockImplementation(() => {});
	respond({}, 500);
	expect(await fetchBindingSide(ISBN)).toBe('right');
	vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new Error('down'))));
	expect(await fetchBindingSide(ISBN)).toBe('right');
});

it('書誌の無い本(404)は記録に残さない', async () => {
	const log = vi.spyOn(console, 'error').mockImplementation(() => {});
	respond({}, 404);
	expect(await fetchBindingSide(ISBN)).toBe('right');
	expect(log).not.toHaveBeenCalled();
});
