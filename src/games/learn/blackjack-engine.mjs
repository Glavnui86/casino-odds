// Average result of every blackjack move for any number of decks. Cards are drawn without replacement:
// the hand, the dealer's card and everything drawn later leave the shoe. tools/blackjack-charts.mjs makes the charts with it.
export const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // 11 = ace, 10 = ten and pictures
export const add = (sum, soft, v) => { sum += v; let aces = soft + (v === 11); while (sum > 21 && aces) { sum -= 10; aces--; } return [sum, aces ? 1 : 0]; };

/** Average results for one shoe; `out` lists the cards already gone from it, the dealer's card not included. `full` may hold another mix of cards. */
export function engine(decks, h17, full = RANKS.map((v) => decks * (v === 10 ? 16 : 4))) {
  const ends = new Map(), stands = new Map(), hits = new Map();
  const left = (up, out) => { const c = [...full]; c[up - 2]--; for (const v of out) c[v - 2]--; return c; };
  const id = (up, out) => up + ':' + [...out].sort((a, b) => a - b).join();
  // The dealer has looked for blackjack: this card cannot be the hidden one
  const barred = (up) => (up === 11 ? 10 : up === 10 ? 11 : 0);

  function dealer(up, out) {
    const key = id(up, out);
    if (ends.has(key)) return ends.get(key);
    const c = left(up, out), res = new Float64Array(6); // 17 … 21, bust
    let n = c.reduce((a, b) => a + b, 0);
    const go = (sum, soft, p, first) => {
      if (sum > 21) { res[5] += p; return; }
      if (sum > 17 || (sum === 17 && !(h17 && soft))) { res[sum - 17] += p; return; }
      const no = first ? barred(up) : 0, all = n - (no ? c[no - 2] : 0);
      for (const v of RANKS) {
        const k = c[v - 2];
        if (!k || v === no) continue;
        const [s, a] = add(sum, soft, v);
        c[v - 2]--; n--;
        go(s, a, (p * k) / all, false);
        c[v - 2]++; n++;
      }
    };
    go(...add(0, 0, up), 1, true);
    ends.set(key, res);
    return res;
  }
  /** Chance of each next card, given that the hidden card is not the barred one. */
  function next(up, out) {
    const c = left(up, out), n = c.reduce((a, b) => a + b, 0), no = barred(up), t = no ? c[no - 2] : 0;
    return RANKS.map((v, i) => (c[i] / (n - 1)) * (v === no ? 1 : 1 - 1 / (n - t)));
  }
  function stand(sum, up, out) {
    const key = sum + '|' + id(up, out);
    if (!stands.has(key)) stands.set(key, dealer(up, out).reduce((a, p, i) => a + p * (i === 5 || i + 17 < sum ? 1 : i + 17 > sum ? -1 : 0), 0));
    return stands.get(key);
  }
  const mean = (up, out, f) => { const p = next(up, out); return RANKS.reduce((a, v, i) => a + (p[i] ? p[i] * f(v, [...out, v]) : 0), 0); };
  function hit(sum, soft, up, out) {
    const key = `${sum}${soft}|${id(up, out)}`;
    if (!hits.has(key)) hits.set(key, mean(up, out, (v, o) => { const [s, a] = add(sum, soft, v); return s > 21 ? -1 : Math.max(stand(s, up, o), s < 21 ? hit(s, a, up, o) : -1); }));
    return hits.get(key);
  }
  const double = (sum, soft, up, out) => 2 * mean(up, out, (v, o) => { const [s] = add(sum, soft, v); return s > 21 ? -1 : stand(s, up, o); });
  function split(x, up, das, seen = []) {
    let rest = 0, same = 0, p = 0;
    next(up, [x, x, ...seen]).forEach((q, i) => {
      if (!q) return;
      const v = RANKS[i], out = [x, x, ...seen, v], [s, a] = add(...add(0, 0, x), v);
      const best = x === 11 ? stand(s, up, out) : Math.max(stand(s, up, out), s < 21 ? hit(s, a, up, out) : -1, das ? double(s, a, up, out) : -1);
      if (v === x && x !== 11) { p = q; same = best; } else rest += q * best;
    });
    // Another card of the same value may be split again; aces get one card each and stay
    return 2 * Math.max(rest + p * same, rest / (1 - 2 * p));
  }
  /** Average result of each move with the cards a, b once the dealer has no blackjack. */
  function moves(a, b, up, das) {
    const [sum, soft] = add(...add(0, 0, a), b), out = [a, b];
    return { S: stand(sum, up, out), H: hit(sum, soft, up, out), D: double(sum, soft, up, out), ...(a === b && { P: split(a, up, das) }) };
  }
  /** The same for a hand of any size, with other cards already seen, plus what the dealer ends with and the risk of the next card. */
  function look(cards, up, das, seen = []) {
    const [sum, soft] = cards.reduce(([s, a], v) => add(s, a, v), [0, 0]), out = [...cards, ...seen], two = cards.length === 2;
    const bust = next(up, out).reduce((a, p, i) => a + (add(sum, soft, RANKS[i])[0] > 21 ? p : 0), 0), c = left(up, out);
    return { sum, soft, bust, ends: [...dealer(up, out)], ten: c[8] / c.reduce((a, b) => a + b, 0), moves: { S: stand(sum, up, out), ...(sum < 21 && { H: hit(sum, soft, up, out), ...(two && { D: double(sum, soft, up, out) }) }), ...(two && cards[0] === cards[1] && { P: split(cards[0], up, das, seen) }) } };
  }
  const chance = (up, a, b) => { const c = left(up, []), n = decks * 52 - 1, p = c[a - 2] / n; c[a - 2]--; return p * (c[b - 2] / (n - 1)) * (a === b ? 1 : 2); };
  return { moves, look, chance, left, barred, full };
}
