import { rank, suit } from '../cards.mjs';
import { score, category, lead } from './poker.mjs';

// Profit for one credit by hand category
export const BLIND = [0, 0, 0, 0, 1, 1.5, 3, 10, 50, 500];
export const TRIPS = [0, 0, 0, 3, 4, 7, 8, 30, 40, 50];

/** `raise` is 0 after a fold, otherwise 1–4 times the ante. */
export function settle({ ante, trips = 0, raise }, hole, board, dealer) {
  const p = score([...hole, ...board]), d = score([...dealer, ...board]);
  const cat = category(p), qualified = category(d) >= 1;
  let back = trips && TRIPS[cat] ? trips * (TRIPS[cat] + 1) : 0;
  let result = 'fold';
  if (raise) {
    const play = ante * raise;
    if (p > d) { result = 'win'; back += play * 2 + ante + ante * BLIND[cat] + (qualified ? ante * 2 : ante); }
    else if (p === d) { result = 'push'; back += play + ante * 2; }
    else { result = 'lose'; back += qualified ? 0 : ante; }
  }
  return { back, result, p, d, qualified };
}

const v = (c) => (rank(c) === 0 ? 14 : rank(c) + 1);

export function raisePreflop([a, b]) {
  const hi = Math.max(v(a), v(b)), lo = Math.min(v(a), v(b)), suited = suit(a) === suit(b);
  if (hi === lo) return hi >= 3;
  if (hi === 14) return true;
  if (hi === 13) return suited || lo >= 5;
  if (hi === 12) return lo >= (suited ? 6 : 8);
  if (hi === 11) return lo >= (suited ? 8 : 10);
  return false;
}

/** Two pair or better, a pair using your cards (not pocket twos), or four to a flush with your ten or higher in it. */
export function raiseFlop(hole, flop) {
  const s = score([...hole, ...flop]);
  if (category(s) >= 2) return true;
  if (category(s) === 1) {
    const pair = lead(s) + 2;
    return hole.some((c) => v(c) === pair) && !(v(hole[0]) === 2 && v(hole[1]) === 2);
  }
  const all = [...hole, ...flop];
  return [0, 1, 2, 3].some((x) => all.filter((c) => suit(c) === x).length === 4 && hole.some((c) => suit(c) === x && v(c) >= 10));
}

/** Exact value of a 1× raise on the river, in antes, over all 990 dealer hands. A fold is worth −2. */
export function riverValue(hole, board) {
  const seen = new Set([...hole, ...board]);
  const rest = [];
  for (let c = 0; c < 52; c++) if (!seen.has(c)) rest.push(c);
  let sum = 0, n = 0;
  const p = score([...hole, ...board]), blind = BLIND[category(p)];
  for (let i = 0; i < rest.length; i++) for (let j = i + 1; j < rest.length; j++) {
    const d = score([rest[i], rest[j], ...board]);
    const q = category(d) >= 1 ? 1 : 0;
    if (p > d) sum += 1 + blind + q;
    else if (p < d) sum -= 2 + q;
    n++;
  }
  return sum / n;
}
