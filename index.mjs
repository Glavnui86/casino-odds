import { RANKS, SUIT_NAMES } from './src/cards.mjs';

export * as cards from './src/cards.mjs';
export * as poker from './src/games/poker.mjs';
export * as equity from './src/games/more/equity.mjs';
export * as blackjack from './src/games/learn/blackjack-engine.mjs';
export * as videoPoker from './src/games/video-poker.mjs';
export * as craps from './src/games/craps.mjs';
export * as roulette from './src/games/roulette.mjs';
export * as baccarat from './src/games/baccarat.mjs';
export * as threeCard from './src/games/three-card.mjs';
export * as holdem from './src/games/holdem.mjs';
export * as sicBo from './src/games/sic-bo.mjs';
export * as dice from './src/games/more/dice-odds.mjs';
export * as risk from './src/games/more/risk.mjs';

/** "As Td 2c" → card numbers. T and 10 are both a ten. */
export const parse = (text) => text.trim().split(/\s+/).map((c) => {
  const r = RANKS.indexOf(c.slice(0, -1).toUpperCase().replace('T', '10')), s = SUIT_NAMES.findIndex((n) => n[0] === c.at(-1).toLowerCase());
  if (r < 0 || s < 0) throw new Error(`Unknown card: ${c}`);
  return s * 13 + r;
});
