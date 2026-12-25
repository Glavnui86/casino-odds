import { randInt } from '../rng.mjs';

export const DOUBLE_ZERO = 37;
export const WHEELS = {
  european: [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26],
  american: [0, 28, 9, 26, 30, 11, 7, 20, 32, 17, 5, 22, 34, 15, 3, 24, 36, 13, 1, 37, 27, 10, 25, 29, 12, 8, 19, 31, 18, 6, 21, 33, 16, 4, 23, 35, 14, 2],
};
export const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const label = (n) => (n === DOUBLE_ZERO ? '00' : String(n));
export const color = (n) => (n === 0 || n === DOUBLE_ZERO ? 'green' : RED.has(n) ? 'red' : 'black');

const plain = (n) => n >= 1 && n <= 36;
/** Bet key → does number n win, and what it pays to one. "n17" is a straight-up bet. */
export const BETS = {
  red: { pays: 1, wins: (n) => RED.has(n) },
  black: { pays: 1, wins: (n) => plain(n) && !RED.has(n) },
  odd: { pays: 1, wins: (n) => plain(n) && n % 2 === 1 },
  even: { pays: 1, wins: (n) => plain(n) && n % 2 === 0 },
  low: { pays: 1, wins: (n) => n >= 1 && n <= 18 },
  high: { pays: 1, wins: (n) => n >= 19 && n <= 36 },
  dozen1: { pays: 2, wins: (n) => n >= 1 && n <= 12 },
  dozen2: { pays: 2, wins: (n) => n >= 13 && n <= 24 },
  dozen3: { pays: 2, wins: (n) => n >= 25 && n <= 36 },
  col1: { pays: 2, wins: (n) => plain(n) && n % 3 === 1 },
  col2: { pays: 2, wins: (n) => plain(n) && n % 3 === 2 },
  col3: { pays: 2, wins: (n) => plain(n) && n % 3 === 0 },
};
for (let i = 0; i <= DOUBLE_ZERO; i++) BETS['n' + i] = { pays: 35, wins: (n) => n === i };

export const spin = (wheel) => WHEELS[wheel][randInt(WHEELS[wheel].length)];

/** Total returned to the player, stakes of winning bets included. */
export function payout(bets, n) {
  let total = 0;
  for (const [key, stake] of Object.entries(bets)) if (BETS[key].wins(n)) total += stake * (BETS[key].pays + 1);
  return total;
}

/**
 * Betting systems. next(state, won) gives the next stake in base units;
 * `won` is null on the first spin.
 */
export const SYSTEMS = {
  flat: { name: 'Flat betting', next: () => 1 },
  martingale: { name: 'Martingale', next: (s, won) => (s.u = won === false ? s.u * 2 : 1), start: { u: 1 } },
  antiMartingale: {
    name: 'Reverse Martingale (Paroli)',
    start: { u: 1, streak: 0 },
    next(s, won) {
      s.streak = won ? s.streak + 1 : 0;
      if (s.streak === 3) s.streak = 0;
      return (s.u = 2 ** s.streak);
    },
  },
  dalembert: {
    name: "D'Alembert",
    start: { u: 1 },
    next: (s, won) => (won === null ? s.u : (s.u = won ? Math.max(1, s.u - 1) : s.u + 1)),
  },
  fibonacci: {
    name: 'Fibonacci',
    start: { i: 0 },
    next(s, won) {
      if (won !== null) s.i = won ? Math.max(0, s.i - 2) : s.i + 1;
      let a = 1, b = 1;
      for (let k = 0; k < s.i; k++) [a, b] = [b, a + b];
      return a;
    },
  },
  labouchere: {
    name: 'Labouchere (1-2-3-4)',
    start: { line: [1, 2, 3, 4], u: 0 },
    next(s, won) {
      if (won === true) s.line = s.line.slice(1, -1);
      if (won === false) s.line = [...s.line, s.u];
      if (!s.line.length) s.line = [1, 2, 3, 4];
      return (s.u = s.line.length === 1 ? s.line[0] : s.line[0] + s.line.at(-1));
    },
  },
};

/**
 * One session. Stops when the bankroll cannot cover the base bet, or after `spins`.
 * A stake is cut to the table limit and to what is left, as at a real table.
 */
export function runSession({ system, wheel, bet = 'red', bankroll, base, limit, spins, trace = 0 }) {
  const sys = SYSTEMS[system];
  const state = structuredClone(sys.start || {});
  const rule = BETS[bet];
  let bank = bankroll, won = null, wagered = 0, peak = bank, low = bank, maxStake = 0, played = 0, limitHits = 0, drawdown = 0;
  const every = trace ? Math.max(1, Math.floor(spins / trace)) : 0;
  const points = trace ? [[0, bank]] : null;
  while (played < spins && bank >= base) {
    const wanted = sys.next(state, won) * base;
    if (wanted > limit) limitHits++;
    const stake = Math.min(wanted, limit, bank);
    won = rule.wins(spin(wheel));
    bank += won ? stake * rule.pays : -stake;
    wagered += stake;
    played++;
    if (stake > maxStake) maxStake = stake;
    if (bank > peak) peak = bank;
    if (peak - bank > drawdown) drawdown = peak - bank;
    if (bank < low) low = bank;
    if (trace && (played % every === 0)) points.push([played, bank]);
  }
  if (trace && points.at(-1)[0] !== played) points.push([played, bank]);
  return { final: bank, played, wagered, peak, low, maxStake, limitHits, drawdown, bust: bank < base, points };
}

export const houseEdge = (wheel) => (wheel === 'american' ? 2 / 38 : 1 / 37);
