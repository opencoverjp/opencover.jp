import { describe, expect, it } from 'vitest';
import { BookUrl } from './bookUrl';

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

/** 書架の前に別のページがある履歴。 */
function setup() {
	const entries = ['before', 'shelf'];
	const log: string[] = [];
	const url = new BookUrl({
		show: async (isbn, replace) => {
			await tick();
			if (replace) entries.pop();
			entries.push(isbn);
		},
		back: () => setTimeout(pop, 0),
		close: () => {
			log.push('close');
			url.set(null);
		},
		idle: () => log.push('idle')
	});
	function pop() {
		entries.pop();
		url.popped();
	}
	const settle = async () => {
		for (let i = 0; i < 20; i++) await tick();
	};
	return { url, entries, log, pop, settle };
}

describe('BookUrl', () => {
	it('開くと 1 つ積み、前後の本へは置き換え、閉じると戻る', async () => {
		const { url, entries, log, settle } = setup();
		url.set('A');
		await settle();
		expect(entries).toEqual(['before', 'shelf', 'A']);
		url.set('B');
		await settle();
		expect(entries).toEqual(['before', 'shelf', 'B']);
		expect(url.active).toBe(true);
		url.set(null);
		await settle();
		expect(entries).toEqual(['before', 'shelf']);
		expect(url.active).toBe(false);
		expect(log).toEqual(['idle']);
	});

	it('ブラウザの「戻る」で詳細を閉じ、それ以上は戻らない', async () => {
		const { url, entries, log, pop, settle } = setup();
		url.set('A');
		await settle();
		pop();
		await settle();
		expect(entries).toEqual(['before', 'shelf']);
		expect(log).toEqual(['close', 'idle']);
	});

	it('終わる前に次の操作が来ても、履歴がずれない', async () => {
		const { url, entries, settle } = setup();
		for (const isbn of ['A', 'B', null, 'C', 'D']) url.set(isbn);
		await settle();
		expect(entries).toEqual(['before', 'shelf', 'D']);
		url.set(null);
		await tick();
		url.set('E');
		await settle();
		expect(entries).toEqual(['before', 'shelf', 'E']);
		url.set('F');
		url.set(null);
		await settle();
		expect(entries).toEqual(['before', 'shelf']);
	});

	it('積み終わる前に閉じたら、積んだ分だけ戻る', async () => {
		const { url, entries, settle } = setup();
		url.set('A');
		url.set(null);
		await settle();
		expect(entries).toEqual(['before', 'shelf']);
	});
});
