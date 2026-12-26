/** Allowance for sub-pixel rounding between measured widths and the browser's line breaking. */
const EPSILON = 0.5;

/**
 * How many leading items of a `flex-wrap` row fit within `maxRows` lines while
 * still leaving room for a trailing item (e.g. a もっとみる card) after them.
 *
 * Replays the browser's line breaking from measured widths: an item goes on
 * the current line if it fits after the gap, otherwise it starts a new line.
 * An item wider than the line still takes a line of its own.
 *
 * @param widths   widths of the items, in order
 * @param trailing width of the item that must come last
 * @param lineWidth width of the flex container
 * @param gap      column gap between items on a line
 */
export function countFittingBefore(
	widths: number[],
	trailing: number,
	lineWidth: number,
	gap: number,
	maxRows: number
): number {
	// Where an item of width w lands after a line that is x wide: [line, new x].
	const place = (line: number, x: number, w: number): [number, number] =>
		x > 0 && x + gap + w > lineWidth + EPSILON ? [line + 1, w] : [line, x > 0 ? x + gap + w : w];

	let line = 1;
	let x = 0;
	let count = 0;
	for (const w of widths) {
		const [nextLine, nextX] = place(line, x, w);
		const [trailingLine] = place(nextLine, nextX, trailing);
		if (trailingLine > maxRows) break;
		[line, x] = [nextLine, nextX];
		count++;
	}
	return count;
}

/**
 * How wide the longest line of a `flex-wrap` row is, laying `widths` out (then
 * `trailing`) the same way as `countFittingBefore`. Lets a container be shrunk
 * to what its items actually take, so a scroller around it ends at the last card
 * instead of at the slack the line breaking left over.
 */
export function usedLineWidth(
	widths: number[],
	trailing: number,
	lineWidth: number,
	gap: number
): number {
	let x = 0;
	let widest = 0;
	for (const w of [...widths, trailing]) {
		x = x > 0 && x + gap + w > lineWidth + EPSILON ? w : x > 0 ? x + gap + w : w;
		widest = Math.max(widest, x);
	}
	return widest;
}
