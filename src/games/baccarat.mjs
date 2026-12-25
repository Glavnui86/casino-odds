import { rank } from '../cards.mjs';

export const DECKS = 8;
export const pip = (c) => (rank(c) >= 9 ? 0 : rank(c) + 1);
export const points = (cards) => cards.reduce((s, c) => s + pip(c), 0) % 10;
// Profit for one credit
export const PAYS = { player: 1, banker: 0.95, tie: 8, playerPair: 11, bankerPair: 11 };

export function dealHand(draw) {
  const player = [draw()], banker = [draw()];
  player.push(draw());
  banker.push(draw());
  const p = points(player), b = points(banker);
  if (p < 8 && b < 8) {
    let third = null;
    if (p <= 5) player.push(third = draw());
    const t = third === null ? null : pip(third);
    const bankerDraws = t === null ? b <= 5
      : b <= 2 || (b === 3 && t !== 8) || (b === 4 && t >= 2 && t <= 7) || (b === 5 && t >= 4 && t <= 7) || (b === 6 && (t === 6 || t === 7));
    if (bankerDraws) banker.push(draw());
  }
  const pp = points(player), bp = points(banker);
  return { player, banker, pp, bp, winner: pp > bp ? 'player' : bp > pp ? 'banker' : 'tie' };
}

export function settle(bets, r) {
  let back = 0;
  for (const [key, stake] of Object.entries(bets)) {
    if (!stake) continue;
    const pair = (h) => rank(h[0]) === rank(h[1]);
    const won = key === r.winner || (key === 'playerPair' && pair(r.player)) || (key === 'bankerPair' && pair(r.banker));
    if (won) back += stake + Math.round(stake * PAYS[key]);
    else if (r.winner === 'tie' && (key === 'player' || key === 'banker')) back += stake;
  }
  return back;
}
