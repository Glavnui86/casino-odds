/** ways[i] = in how many ways n dice show the sum n + i. Exact up to 2^53, which 10 dice with 20 sides stay below. */
export function ways(n, sides) {
  let w = [1];
  for (let d = 0; d < n; d++) { const next = Array(w.length + sides - 1).fill(0); w.forEach((x, i) => { for (let s = 0; s < sides; s++) next[i + s] += x; }); w = next; }
  return w;
}
export const MODES = { exact: (s, t) => s === t, least: (s, t) => s >= t, most: (s, t) => s <= t };
/** Chance that n dice make a sum that is exactly, at least or at most `target`. */
export const sumChance = (n, sides, mode, target) => ways(n, sides).reduce((a, w, i) => a + (MODES[mode](n + i, target) ? w : 0), 0) / sides ** n;

const choose = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return r; };
/** Chance of k or more hits in n tries with chance p each. */
export const atLeast = (k, n, p) => { let miss = 0; for (let i = 0; i < k; i++) miss += choose(n, i) * p ** i * (1 - p) ** (n - i); return Math.max(0, 1 - miss); };
/** Chance of a run of r hits in a row somewhere in n tries. */
export function streak(r, n, p) {
  let run = [1, ...Array(r - 1).fill(0)], done = 0;
  for (let i = 0; i < n; i++) { const alive = run.reduce((a, b) => a + b, 0); done += run[r - 1] * p; run = [alive * (1 - p), ...run.slice(0, -1).map((x) => x * p)]; }
  return done;
}
/** Tries needed until a hit is at least this likely. */
export const triesFor = (p, sure) => Math.ceil(Math.log(1 - sure) / Math.log(1 - p) - 1e-9);
