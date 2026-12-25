import { shuffle } from './rng.mjs';

// A card is 0–51: rank = card % 13 (0 = ace, 12 = king), suit = card / 13.
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const SUITS = ['♠', '♥', '♦', '♣'];
export const SUIT_NAMES = ['spades', 'hearts', 'diamonds', 'clubs'];
const RANK_NAMES = { A: 'ace', J: 'jack', Q: 'queen', K: 'king' };

export const rank = (c) => c % 13;
export const suit = (c) => Math.floor(c / 13);
export const isRed = (c) => suit(c) === 1 || suit(c) === 2;
export const cardName = (c) => `${RANK_NAMES[RANKS[rank(c)]] || RANKS[rank(c)]} of ${SUIT_NAMES[suit(c)]}`;

export function shoe(decks) {
  const cards = [];
  for (let d = 0; d < decks; d++) for (let c = 0; c < 52; c++) cards.push(c);
  return shuffle(cards);
}
