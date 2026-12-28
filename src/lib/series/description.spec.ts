import { describe, expect, it } from 'vitest';
import { describeShelves } from './description.ts';

const catalog = {
	series: [
		{ name: 'asahi-shinsho', publisher_id: 40, type_id: 1, established_year: 2006, ended_year: null }
	],
	publishers: [{ id: 40, name: 'asahi', name_ja: '朝日新聞出版' }],
	types: [{ id: 1, name: 'shinsho', name_ja: '新書' }]
};

describe('describeShelves', () => {
	it('書架の名前と読みに、出版社・種類・年を合わせて説明文を作る', () => {
		const [shelf] = describeShelves(
			[
				{
					name: 'asahi-shinsho',
					displayName: '朝日新書',
					displayNameKana: 'あさひしんしょ',
					description: '固定の説明',
					count: 3
				}
			],
			catalog
		);
		expect(shelf.description).toBe(
			'朝日新書（あさひしんしょ）は、朝日新聞出版が2006年から発行している新書のシリーズです。'
		);
		expect(shelf.count).toBe(3);
	});

	it('シリーズが見つからない書架と、材料が取れなかったときは、既定の説明文にする', () => {
		const shelf = {
			name: 'hayakawa-bunko-ja',
			displayName: 'ハヤカワ文庫JA',
			description: '固定の説明'
		};
		const expected = [{ ...shelf, description: 'ハヤカワ文庫JAを収めています。' }];
		expect(describeShelves([shelf], catalog)).toEqual(expected);
		expect(describeShelves([shelf], null)).toEqual(expected);
	});
});
