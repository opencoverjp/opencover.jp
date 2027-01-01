import { expect, it, vi } from 'vitest';

vi.mock('$app/env', () => ({ dev: false }));
vi.mock('#lib/staging.ts', () => ({ isStaging: true }));

const { handle } = await import('./hooks.server.ts');

it('ステージングでは、ヘッダーを変更できない応答にも noindex を付ける', async () => {
	// Cache API の応答と同じく、fetch の応答はヘッダーを変更できない
	const immutable = await fetch('data:application/json,{"widths":[1]}');
	expect(() => immutable.headers.set('x-test', '1')).toThrow();

	const response = await handle({
		event: { url: new URL('https://staging.opencover.jp/api/series/bluebacks/sizes') },
		resolve: () => immutable
	} as unknown as Parameters<typeof handle>[0]);

	expect(response.status).toBe(200);
	expect(response.headers.get('x-robots-tag')).toBe('noindex, nofollow');
	expect(response.headers.get('content-type')).toBe('application/json');
	expect(await response.json()).toEqual({ widths: [1] });
});
