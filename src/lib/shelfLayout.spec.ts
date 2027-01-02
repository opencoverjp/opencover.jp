import { expect, it } from 'vitest';
import { arrangeBooks } from './shelfLayout.ts';

const arrange = (sides: string) =>
	arrangeBooks([...sides].map((s) => (s === 'L' ? 'left' : 'right')));
const overlaps = (sides: string) => arrange(sides).map((b) => b.overlap);

it('右綴じだけなら、左の本ほど手前に置き、2冊目以降を左隣の後ろに重ねる', () => {
	expect(arrange('RRR')).toEqual([
		{ overlap: 0, zIndex: 3 },
		{ overlap: 0.5, zIndex: 2 },
		{ overlap: 0.5, zIndex: 1 }
	]);
});

it('左綴じだけなら、右の本ほど手前に置き、最後の本以外を右隣の後ろに重ねる', () => {
	expect(arrange('LLL')).toEqual([
		{ overlap: 0.5, zIndex: 1 },
		{ overlap: 0.5, zIndex: 2 },
		{ overlap: 0, zIndex: 3 }
	]);
});

it('綴じ方向の違う本どうしは重ねない', () => {
	expect(overlaps('LR')).toEqual([0, 0]);
	expect(overlaps('RL')).toEqual([0, 0]);
	expect(overlaps('RLRRL')).toEqual([0, 0, 0, 0.5, 0]);
	expect(overlaps('LLRR')).toEqual([0.5, 0, 0, 0.5]);
});

it('重ねる本は、どの並びでも隣より奥になり、z-index は 1 以上になる', () => {
	for (let n = 0; n < 32; n++) {
		const sides = n.toString(2).padStart(5, '0').replaceAll('0', 'R').replaceAll('1', 'L');
		const books = arrange(sides);
		books.forEach((book, i) => {
			expect(book.zIndex).toBeGreaterThanOrEqual(1);
			if (!book.overlap) return;
			const neighbour = books[sides[i] === 'L' ? i + 1 : i - 1];
			expect(neighbour.zIndex).toBeGreaterThan(book.zIndex);
		});
	}
});

it('1冊と0冊', () => {
	expect(arrange('L')).toEqual([{ overlap: 0, zIndex: 1 }]);
	expect(arrange('')).toEqual([]);
});
