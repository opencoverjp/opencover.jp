import { defineParams } from '@sveltejs/kit/params';

/**
 * Matches a 棚 (shelf position) segment: a 1-indexed positive integer.
 *
 * Constraining this to digits keeps `[[pos=shelfpos]]` from ever shadowing the
 * static sibling routes under `[shelf]/` (`iframe`, `map`), and keeps
 * the canonical form of a position unique — `0` and leading zeros (`/07`) 404
 * rather than rendering the same shelf under a second URL.
 */
const matchShelfpos = (param: string) => /^[1-9]\d*$/.test(param);

export const params = defineParams({
	shelfpos: (param) => (matchShelfpos(param) ? param : undefined)
});
