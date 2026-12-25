// Chance to lose a whole bankroll, worked out exactly from every result a bet can have.
import { PAYS } from '../baccarat.mjs';

/** [profit, chance] for one unit bet, `step` is the size of the smallest amount that can be won. */
const evens = (win) => [[1, win], [-1, 1 - win]];
export const GAMES = {
  red: { name: 'Roulette, red or black, one zero', out: evens(18 / 37) },
  red00: { name: 'Roulette, red or black, two zeros', out: evens(18 / 38) },
  number: { name: 'Roulette, one number, one zero', out: [[35, 1 / 37], [-1, 36 / 37]] },
  pass: { name: 'Craps, pass line', out: evens(244 / 495) },
  player: { name: 'Baccarat, player', out: [[1, 0.446247], [0, 0.095156], [-1, 0.458597]] },
  banker: { name: 'Baccarat, banker', step: 0.05, out: [[PAYS.banker, 0.458597], [0, 0.095156], [-1, 0.446247]] },
  // 54 million hands played by the book with the rules of our blackjack game
  blackjack: { name: 'Blackjack, book play', step: 0.5, out: [[6, 0.000039], [5, 0.00015], [4, 0.000728], [3, 0.002363], [2, 0.058646], [1.5, 0.045258], [1, 0.316846], [0, 0.084988], [-0.5, 0.044658], [-1, 0.401656], [-2, 0.042064], [-3, 0.002015], [-4, 0.000477], [-5, 0.000112]] },
  // perfect play in Jacks or Better 9/6
  poker: { name: 'Video poker 9/6, best play', out: [[799, 0.0000247583], [49, 0.000109309], [24, 0.0023625457], [8, 0.0115122073], [5, 0.011014511], [3, 0.0112293672], [2, 0.0744486986], [1, 0.1292789025], [0, 0.2145850311], [-1, 0.5454346691]] },
};
export const mean = (g) => GAMES[g].out.reduce((a, [x, q]) => a + x * q, 0);
export const spread = (g) => Math.sqrt(GAMES[g].out.reduce((a, [x, q]) => a + (x - mean(g)) ** 2 * q, 0));

/**
 * After `rounds` bets of one unit: `ruin[b]` is the chance that a bankroll of b steps no longer covers a bet,
 * `goal[b]` that it has reached `target` units first. Works back from the last round, so one run answers every bankroll.
 * `seen(n, ruin, k)` is called after each round.
 */
export function risk(game, rounds, { target = 0, seen } = {}) {
  const { out, step = 1 } = GAMES[game], k = Math.round(1 / step), moves = out.map(([x, q]) => [Math.round(x * k), q]);
  // Without a target the table ends nine deviations away, where the risk is below one in a trillion
  const size = (target || Math.ceil(9 * spread(game) * Math.sqrt(rounds) - Math.min(0, mean(game)) * rounds) + 9) * k;
  const table = () => new Float64Array(size + 1);
  let ruin = table().fill(1, 0, k), goal = table(), r2 = table(), g2 = table();
  for (let n = 0; n < rounds; n++) {
    r2.fill(0, k); g2.fill(0, k, size); r2.fill(1, 0, k);
    for (const [d, q] of moves) {
      const from = Math.max(k, -d), to = Math.max(from, Math.min(size, size - d));
      for (let b = k; b < from; b++) r2[b] += q;
      for (let b = from; b < to; b++) r2[b] += q * ruin[b + d];
      if (!target) continue;
      for (let b = from; b < to; b++) g2[b] += q * goal[b + d];
      for (let b = to; b < size; b++) g2[b] += q;
    }
    [ruin, r2] = [r2, ruin]; [goal, g2] = [g2, goal];
    seen?.(n + 1, ruin, k);
  }
  return { ruin, goal, k };
}
/** The smallest bankroll in units whose risk is not above `limit`. */
export const enough = ({ ruin, k }, limit) => { const b = ruin.findIndex((x) => x <= limit); return Math.ceil(b / k); };
