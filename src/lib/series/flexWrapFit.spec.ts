import { describe, expect, it } from 'vitest';
import { countFittingBefore, usedLineWidth } from './flexWrapFit';

describe('countFittingBefore', () => {
	// Line 100 wide, gap 10.

	it('keeps every item when they and the trailing item fit', () => {
		expect(countFittingBefore([30, 30], 20, 100, 10, 2)).toBe(2);
	});

	it('leaves room on the last line for the trailing item', () => {
		// Line 1: 40 + 50 = 100. Line 2: 40 + 50 = 100, no room for the trailing 20,
		// so the 4th item is dropped: 40 + 20 fits.
		expect(countFittingBefore([40, 50, 40, 50, 40], 20, 100, 10, 2)).toBe(3);
	});

	it('wraps exactly at the line width', () => {
		// 45 + 10 + 45 = 100 fills one line, so the trailing item would go to line 2:
		// on a single line only the first item fits beside it.
		expect(countFittingBefore([45, 45], 30, 100, 10, 1)).toBe(1);
		expect(countFittingBefore([45, 45], 30, 100, 10, 2)).toBe(2);
	});

	it('tolerates sub-pixel rounding', () => {
		expect(countFittingBefore([45.2, 45.2], 30, 100, 10, 2)).toBe(2);
		expect(countFittingBefore([45.2, 45.2, 30], 30, 100, 10, 2)).toBe(3);
	});

	it('gives an over-wide item a line of its own', () => {
		expect(countFittingBefore([150, 30], 20, 100, 10, 2)).toBe(2);
		expect(countFittingBefore([150, 150], 20, 100, 10, 2)).toBe(1);
	});

	it('returns 0 for no items', () => {
		expect(countFittingBefore([], 20, 100, 10, 2)).toBe(0);
	});
});

describe('usedLineWidth', () => {
	it('is the widest line, trailing item included', () => {
		// Line 1: 40 + 10 + 40 = 90 (a third 40 would overflow 100). Line 2: 40 + 10 + 20 = 70.
		expect(usedLineWidth([40, 40, 40], 20, 100, 10)).toBe(90);
	});

	it('counts a line that the trailing item extends', () => {
		// Line 1: 30 + 10 + 30 = 70. A trailing 25 would make it 105, so it wraps (widest 70);
		// a trailing 20 fits beside them: 70 + 10 + 20 = 100.
		expect(usedLineWidth([30, 30], 25, 100, 10)).toBe(70);
		expect(usedLineWidth([30, 30], 20, 100, 10)).toBe(100);
	});

	it('is just the trailing item when nothing precedes it', () => {
		expect(usedLineWidth([], 20, 100, 10)).toBe(20);
	});
});
