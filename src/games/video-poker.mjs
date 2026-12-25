import { score, category, lead } from './poker.mjs';

// Jacks or Better, 9/6 full pay. Index = hand category, value = credits returned per credit bet.
export const PAY = [0, 0, 2, 3, 4, 6, 9, 25, 50, 800];
export const JACKS = 1;
const JACK = 9; // two = 0

export function payFor(cards) {
  const s = score(cards), cat = category(s);
  return cat === 1 ? (lead(s) >= JACK ? JACKS : 0) : PAY[cat];
}
export function handName(cards) {
  const s = score(cards), cat = category(s);
  if (cat === 1) return lead(s) >= JACK ? 'Jacks or better' : 'Low pair';
  return ['Nothing', '', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush', 'Royal flush'][cat];
}

/** Exact average return of every one of the 32 ways to hold, best first. */
export function analyse(hand) {
  const deck = [];
  for (let c = 0; c < 52; c++) if (!hand.includes(c)) deck.push(c);
  const out = [];
  for (let mask = 0; mask < 32; mask++) {
    const cards = hand.filter((_, i) => (mask >> i) & 1), held = cards.length;
    let sum = 0, n = 0;
    const go = (from, left) => {
      if (!left) { sum += payFor(cards); n++; return; }
      for (let i = from; i <= deck.length - left; i++) { cards.push(deck[i]); go(i + 1, left - 1); cards.pop(); }
    };
    go(0, 5 - held);
    out.push({ mask, ev: sum / n });
  }
  return out.sort((a, b) => b.ev - a.ev);
}

/** Hands where two good ideas compete, such as a low pair and four to a flush. */
export function tricky(cards) {
  const v = (c) => (c % 13 === 0 ? 13 : c % 13), suits = [0, 1, 2, 3].map((x) => cards.filter((c) => Math.floor(c / 13) === x));
  const cat = category(score(cards)), ranks = [...new Set(cards.map(v))], high = ranks.filter((r) => r >= 10).length;
  const near = ranks.some((r) => ranks.filter((q) => q >= r && q < r + 5).length >= 4);
  return cat < 6 && [cat > 0, suits.some((s) => s.length === 4), suits.some((s) => s.filter((c) => v(c) >= 9).length >= 3), near, !cat && high >= 2].filter(Boolean).length >= 2;
}
