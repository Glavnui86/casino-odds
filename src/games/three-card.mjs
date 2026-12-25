import { score3, category3 } from './poker.mjs';

export const PAIR_PLUS = [0, 1, 4, 6, 30, 40]; // by category: pair, flush, straight, trips, straight flush
export const ANTE_BONUS = [0, 0, 0, 1, 4, 5];
const QUEEN_HIGH = 10 * 256;
const Q64 = 10 * 256 + 4 * 16 + 2; // queen-six-four, two = 0

export const qualifies = (s) => s >= QUEEN_HIGH;
export const shouldPlay = (cards) => score3(cards) >= Q64;

/** Credits handed back, stakes included. */
export function settle({ ante = 0, pairPlus = 0, play }, player, dealer) {
  const p = score3(player), d = score3(dealer), cat = category3(p);
  let back = pairPlus && PAIR_PLUS[cat] ? pairPlus * (PAIR_PLUS[cat] + 1) : 0;
  let result = 'fold';
  if (play && ante) {
    back += ante * ANTE_BONUS[cat];
    if (!qualifies(d)) { result = 'noqualify'; back += ante * 3; }
    else if (p > d) { result = 'win'; back += ante * 4; }
    else if (p === d) { result = 'push'; back += ante * 2; }
    else result = 'lose';
  }
  return { back, result, p, d };
}
