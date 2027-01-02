/** 背のある側(表紙から見て)。right = 右綴じ、left = 左綴じ */
type BindingSide = 'right' | 'left';

/** 後ろに重ねる、表紙の見えている幅に対する割合 */
const OVERLAP = 0.5;

/**
 * 表紙を見せて並べた本の、重ねる割合(Book3D の overlap)と前後(z-index)。
 *
 * 本は表紙側の隣(右綴じは左隣、左綴じは右隣)の後ろに重ねる。ただし、隣が同じ綴じ方向の
 * ときだけにする。違うと、表紙どうしが向き合って互いに隠し合ってしまう。
 */
export function arrangeBooks(sides: BindingSide[]): { overlap: number; zIndex: number }[] {
	// 右綴じの右隣は 1 つ奥に、左綴じの右隣は 1 つ手前に置く
	let depth = 0;
	const depths = sides.map((_, i) => {
		if (i > 0) depth += sides[i - 1] === 'left' ? 1 : -1;
		return depth;
	});
	const back = Math.min(...depths);
	return sides.map((side, i) => ({
		overlap: sides[side === 'left' ? i + 1 : i - 1] === side ? OVERLAP : 0,
		zIndex: depths[i] - back + 1
	}));
}
