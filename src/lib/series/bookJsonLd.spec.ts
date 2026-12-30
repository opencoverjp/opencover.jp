import { expect, it } from 'vitest';
import { bookJsonLd } from './bookJsonLd';

it('本とパンくずを出し、書名で script を閉じられない', () => {
	const json = bookJsonLd(
		{
			isbn: '9784003101018',
			title: '題</script>',
			authors: [
				{ name: '甲', role: '著' },
				{ name: '乙', role: '訳' }
			],
			year: 1990
		},
		{ name: 'iwanami-bunko', displayName: '岩波文庫' },
		'https://opencover.jp/series/iwanami-bunko/isbn/9784003101018'
	);
	expect(json).not.toContain('<');
	const [book, crumbs] = JSON.parse(json)['@graph'];
	expect(book).toMatchObject({ name: '題</script>', isbn: '9784003101018', datePublished: '1990' });
	expect(book.author).toEqual([{ '@type': 'Person', name: '甲' }]);
	expect(crumbs.itemListElement.map((c: { name: string }) => c.name)).toEqual([
		'ホーム',
		'対応シリーズ',
		'岩波文庫',
		'題</script>'
	]);
});
