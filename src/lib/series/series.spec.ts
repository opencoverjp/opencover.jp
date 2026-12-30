import { describe, expect, it } from 'vitest';
import { approxBookCount, filterSeries, limitSorts, pickRandomRanges, sortByReading, type Series } from './series';

const series = (s: Partial<Series> & { name: string }): Series => ({
	displayName: s.name,
	count: 0,
	...s
});

describe('sortByReading', () => {
	it('読みの順に並べ、読みがなければ名前を使う', () => {
		const list = [
			series({ name: 'iwanami-shinsho', displayName: '岩波新書', displayNameKana: 'いわなみしんしょ' }),
			series({ name: 'iwanami-bunko', displayName: '岩波文庫', displayNameKana: 'いわなみぶんこ' }),
			series({ name: 'kuroshio-bunko', displayName: 'くろしお文庫' }),
			series({ name: 'chikuma-bunko', displayName: 'ちくま文庫', displayNameKana: 'ちくまぶんこ' }),
			series({ name: 'aoitori', displayName: '青い鳥文庫', displayNameKana: 'あおいとりぶんこ' })
		];
		expect(sortByReading(list).map((s) => s.name)).toEqual([
			'aoitori',
			'iwanami-shinsho',
			'iwanami-bunko',
			'kuroshio-bunko',
			'chikuma-bunko'
		]);
	});
});

describe('filterSeries', () => {
	const list = [
		series({ name: 'iwanami-bunko', displayName: '岩波文庫' }),
		series({
			name: 'iwanami-shinsho',
			displayName: '岩波新書',
			displayNameKana: 'いわなみしんしょ',
			description: '教養の新書'
		}),
		series({ name: 'chikuma-bunko', displayName: 'ちくま文庫' })
	];
	const names = (q: string) => filterSeries(list, q).map((s) => s.name);

	it('空の検索語なら全件', () => {
		expect(names('')).toHaveLength(3);
		expect(names('  \u3000 ')).toHaveLength(3);
	});

	it('名前・説明・読み・書架名に当たる', () => {
		expect(names('岩波')).toEqual(['iwanami-bunko', 'iwanami-shinsho']);
		expect(names('教養')).toEqual(['iwanami-shinsho']);
		expect(names('シンショ')).toEqual(['iwanami-shinsho']);
		expect(names('ＩＷＡＮＡＭＩ')).toEqual(['iwanami-bunko', 'iwanami-shinsho']);
		expect(names('チクマ')).toEqual(['chikuma-bunko']);
	});

	it('空白で区切った語はすべて含む必要がある', () => {
		expect(names('岩波 新書')).toEqual(['iwanami-shinsho']);
		expect(names('岩波\u3000文庫')).toEqual(['iwanami-bunko']);
		expect(names('講談社')).toEqual([]);
	});
});

describe('approxBookCount', () => {
	it('合計を千冊未満で切り捨て、桁区切りを付ける', () => {
		expect(approxBookCount([series({ name: 'a', count: 90000 }), series({ name: 'b', count: 1999 })])).toBe(
			'91,000'
		);
	});
});

describe('pickRandomRanges', () => {
	const list = [
		series({ name: 'a', count: 10 }),
		series({ name: 'empty', count: 0 }),
		series({ name: 'b', count: 3 }),
		series({ name: 'c', count: 87 })
	];
	const pick = (r: number) => {
		const [{ series, offset }] = pickRandomRanges(list, 1, 5, () => r);
		return [series.name, offset];
	};

	it('通しの位置を、書架とその中の位置に直す', () => {
		expect(pick(0)).toEqual(['a', 0]);
		expect(pick(0.13)).toEqual(['c', 0]);
		expect(pick(0.5)).toEqual(['c', 37]);
	});

	it('書架の末尾を越えず、size より小さい書架は先頭から取る', () => {
		expect(pick(0.09)).toEqual(['a', 5]);
		expect(pick(0.12)).toEqual(['b', 0]);
		expect(pick(0.999)).toEqual(['c', 82]);
	});

	it('指定した数だけ選び、本がなければ空', () => {
		expect(pickRandomRanges(list, 10, 5)).toHaveLength(10);
		expect(pickRandomRanges([], 10, 5)).toEqual([]);
	});
});

describe('limitSorts', () => {
	it('ちくまプリマー新書からは請求記号順を外す', () => {
		const shelf = { name: 'chikuma-primer-shinsho', sorts: ['callId', 'year'] };
		expect(limitSorts(shelf).sorts).toEqual(['year']);
	});

	it('ほかの書架はそのまま', () => {
		const shelf = { name: 'chikuma-shinsho', sorts: ['callId', 'year'] };
		expect(limitSorts(shelf)).toBe(shelf);
	});
});
