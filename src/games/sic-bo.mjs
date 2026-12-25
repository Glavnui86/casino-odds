import { randInt } from '../rng.mjs';

export const roll = () => [randInt(6) + 1, randInt(6) + 1, randInt(6) + 1];
export const TOTALS = { 4: 60, 5: 30, 6: 17, 7: 12, 8: 8, 9: 6, 10: 6, 11: 6, 12: 6, 13: 8, 14: 12, 15: 17, 16: 30, 17: 60 };

/** Profit for one credit on bet `key`, or −1 when it loses. */
export function result(key, dice) {
  const sum = dice[0] + dice[1] + dice[2];
  const triple = dice[0] === dice[1] && dice[1] === dice[2];
  const count = (n) => dice.filter((d) => d === n).length;
  const n = Number(key.slice(-1));
  if (key === 'small') return !triple && sum <= 10 ? 1 : -1;
  if (key === 'big') return !triple && sum >= 11 ? 1 : -1;
  if (key === 'anyTriple') return triple ? 30 : -1;
  if (key.startsWith('total')) return sum === Number(key.slice(5)) ? TOTALS[sum] : -1;
  if (key.startsWith('triple')) return count(n) === 3 ? 180 : -1;
  if (key.startsWith('double')) return count(n) >= 2 ? 10 : -1;
  if (key.startsWith('single')) return count(n) || -1;
  throw new Error(`Unknown bet: ${key}`);
}

export const settle = (bets, dice) => Object.entries(bets).reduce((s, [k, stake]) => { const r = result(k, dice); return r < 0 ? s : s + stake * (r + 1); }, 0);
