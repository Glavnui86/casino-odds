import { randInt } from '../../rng.mjs';
import { score, category } from '../poker.mjs';

const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
export const blank = (players) => ({ n: 0, win: Array(players).fill(0), tie: Array(players).fill(0), share: Array(players).fill(0), kinds: Array(10).fill(0) });

function judge(hands, board, t) {
  const s = hands.map((h) => score([h[0], h[1], ...board])), top = Math.max(...s), best = s.reduce((a, x) => a + (x === top), 0);
  t.n++; t.kinds[category(s[0])]++;
  s.forEach((x, i) => { if (x === top) { best === 1 ? t.win[i]++ : t.tie[i]++; t.share[i] += 1 / best; } });
}
/** `hands` = two cards or an empty list (any two cards) for each player, `board` = 0 to 5 cards. */
export const deckOf = ({ hands, board }) => { const seen = new Set([...hands.flat(), ...board]); return Array.from({ length: 52 }, (_, c) => c).filter((c) => !seen.has(c)); };
/** How many boards are still possible, or Infinity when a hand is unknown. */
export const cases = (g) => (g.hands.some((h) => !h.length) ? Infinity : choose(deckOf(g).length, 5 - g.board.length));

/** Goes through every board that can still come. */
export function exact(g) {
  const t = blank(g.hands.length), rest = deckOf(g), board = [...g.board];
  (function go(from) { if (board.length === 5) return judge(g.hands, board, t); for (let i = from; i < rest.length; i++) { board.push(rest[i]); go(i + 1); board.pop(); } })(0);
  return t;
}
/** Adds `n` random deals to the tally `t`. */
export function sample(g, n, t = blank(g.hands.length)) {
  const rest = deckOf(g), open = 5 - g.board.length;
  for (let k = 0; k < n; k++) {
    let used = 0;
    const next = () => { const j = used + randInt(rest.length - used); [rest[used], rest[j]] = [rest[j], rest[used]]; return rest[used++]; };
    const board = [...g.board]; for (let i = 0; i < open; i++) board.push(next());
    judge(g.hands.map((h) => (h.length ? h : [next(), next()])), board, t);
  }
  return t;
}
/** Share of the pot you need to win so that a call pays. */
export const potOdds = (pot, call) => call / (pot + call);
