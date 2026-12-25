import { rank, suit } from '../cards.mjs';

export const HAND_NAMES = ['High card', 'Pair', 'Two pair', 'Three of a kind', 'Straight', 'Flush', 'Full house', 'Four of a kind', 'Straight flush', 'Royal flush'];

const high = (c) => (rank(c) + 12) % 13; // 0 = two … 12 = ace

/** Highest straight in a 13-bit rank mask: index of its top card, or −1. */
function straightTop(mask) {
  for (let t = 12; t >= 4; t--) if (((mask >> (t - 4)) & 31) === 31) return t;
  return (mask & 0b1000000001111) === 0b1000000001111 ? 3 : -1;
}

const counts = new Uint8Array(13);
const suits = new Uint8Array(4);
const suitMask = new Uint16Array(4);

/**
 * Best five-card hand out of 5–7 cards as one comparable number:
 * category × 16^5 plus the ranks that break ties.
 */
export function score(cards) {
  counts.fill(0); suits.fill(0); suitMask.fill(0);
  let mask = 0;
  for (const c of cards) {
    const r = high(c), s = suit(c);
    counts[r]++; suits[s]++; suitMask[s] |= 1 << r; mask |= 1 << r;
  }
  let flush = -1;
  for (let s = 0; s < 4; s++) if (suits[s] >= 5) flush = s;
  if (flush >= 0) {
    const t = straightTop(suitMask[flush]);
    if (t >= 0) return pack(t === 12 ? 9 : 8, [t]);
  }
  let quad = -1, trip = -1, trip2 = -1, p1 = -1, p2 = -1;
  for (let r = 12; r >= 0; r--) {
    if (counts[r] === 4) quad = r;
    else if (counts[r] === 3) trip < 0 ? (trip = r) : trip2 < 0 && (trip2 = r);
    else if (counts[r] === 2) p1 < 0 ? (p1 = r) : p2 < 0 && (p2 = r);
  }
  const top = (m, n, skip = 0) => { const out = []; for (let r = 12; r >= 0 && out.length < n; r--) if ((m >> r) & 1 && !((skip >> r) & 1)) out.push(r); return out; };
  if (quad >= 0) return pack(7, [quad, ...top(mask, 1, 1 << quad)]);
  if (trip >= 0 && (trip2 >= 0 || p1 >= 0)) return pack(6, [trip, Math.max(trip2, p1)]);
  if (flush >= 0) return pack(5, top(suitMask[flush], 5));
  const t = straightTop(mask);
  if (t >= 0) return pack(4, [t]);
  if (trip >= 0) return pack(3, [trip, ...top(mask, 2, 1 << trip)]);
  if (p2 >= 0) return pack(2, [p1, p2, ...top(mask, 1, (1 << p1) | (1 << p2))]);
  if (p1 >= 0) return pack(1, [p1, ...top(mask, 3, 1 << p1)]);
  return pack(0, top(mask, 5));
}
function pack(cat, ranks) {
  let v = cat;
  for (let i = 0; i < 5; i++) v = v * 16 + (ranks[i] ?? 0);
  return v;
}
export const category = (s) => Math.floor(s / 16 ** 5);
export const lead = (s) => Math.floor(s / 16 ** 4) % 16; // rank of the pair, trips…

/** Three-card poker: a straight beats a flush. 0 high card, 1 pair, 2 flush, 3 straight, 4 trips, 5 straight flush. */
export const THREE_NAMES = ['High card', 'Pair', 'Flush', 'Straight', 'Three of a kind', 'Straight flush'];
export function score3(cards) {
  const r = cards.map(high).sort((a, b) => b - a);
  const flush = suit(cards[0]) === suit(cards[1]) && suit(cards[1]) === suit(cards[2]);
  let st = r[0] - r[1] === 1 && r[1] - r[2] === 1 ? r[0] : -1;
  if (r[0] === 12 && r[1] === 1 && r[2] === 0) st = 1;
  let cat = 0, k = r;
  if (st >= 0) { cat = flush ? 5 : 3; k = [st, 0, 0]; }
  else if (r[0] === r[2]) cat = 4;
  else if (flush) cat = 2;
  else if (r[0] === r[1]) cat = 1;
  else if (r[1] === r[2]) { cat = 1; k = [r[1], r[1], r[0]]; }
  return cat * 4096 + k[0] * 256 + k[1] * 16 + k[2];
}
export const category3 = (s) => Math.floor(s / 4096);
