import { describe, expect, it } from 'vitest';
import { filterSeries, sortByReading, type Series } from './series';

const series = (s: Partial<Series> & { name: string }): Series => ({
	libName: 'lib',
	displayName: s.name,
	count: 0,
	...s
});

describe('sortByReading', () => {
	it('館をまたいで読みの順に並べ、読みがなければ名前を使う', () => {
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
		series({ libName: 'iwanami-catalog-library', name: 'iwanami-bunko', displayName: '岩波文庫' }),
		series({
			libName: 'iwanami-catalog-library',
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

	it('名前・説明・読み・書架名・館名に当たる', () => {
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
