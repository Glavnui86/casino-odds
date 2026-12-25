import { randInt } from '../rng.mjs';

export const POINTS = [4, 5, 6, 8, 9, 10];
// [pays, to]: 7:6 on a place bet means 7 credits for every 6 staked.
export const PLACE = { 4: [9, 5], 5: [7, 5], 6: [7, 6], 8: [7, 6], 9: [7, 5], 10: [9, 5] };
export const ODDS = { 4: [2, 1], 5: [3, 2], 6: [6, 5], 8: [6, 5], 9: [3, 2], 10: [2, 1] };
export const HARDWAYS = { 4: 7, 6: 9, 8: 9, 10: 7 };

export const roll = () => [randInt(6) + 1, randInt(6) + 1];
const CLASSIC = { points: POINTS, place: PLACE, odds: ODDS, natural: [7, 11], craps: [2, 3, 12] };
export const table = (rules = CLASSIC) => ({ point: 0, bets: {}, rules });

/** Which bets may be added or taken down now. */
export function allowed(t, key) {
  if (key === 'pass' || key === 'dont') return !t.point;
  if (key === 'passOdds') return !!t.point && !!t.bets.pass;
  if (key === 'dontOdds') return !!t.point && !!t.bets.dont;
  return true;
}
/** A pass line bet is locked once a point is set. */
export const removable = (t, key) => key !== 'pass' || !t.point;

/**
 * Resolve one roll. Winning line, field and one-roll bets come off the table;
 * place bets and hardways stay up and only their winnings are paid.
 * Returns the events and the credits handed back; `t` is changed in place.
 */
export function resolve(t, [a, b]) {
  const sum = a + b, hard = a === b, b0 = t.bets, events = [], { points, place, odds, natural, craps } = t.rules || CLASSIC;
  let back = 0;
  const win = (key, profit, off = true) => { back += profit + (off ? b0[key] : 0); events.push({ key, result: 'win', profit }); if (off) delete b0[key]; };
  const lose = (key) => { events.push({ key, result: 'lose', profit: -b0[key] }); delete b0[key]; };
  const push = (key) => { back += b0[key]; events.push({ key, result: 'push', profit: 0 }); delete b0[key]; };

  if (b0.field) [2, 3, 4, 9, 10, 11, 12].includes(sum) ? win('field', b0.field * (sum === 2 ? 2 : sum === 12 ? 3 : 1)) : lose('field');
  if (b0.any7) sum === 7 ? win('any7', b0.any7 * 4) : lose('any7');
  if (b0.anyCraps) [2, 3, 12].includes(sum) ? win('anyCraps', b0.anyCraps * 7) : lose('anyCraps');

  const on = t.point > 0; // place bets and hardways are off on the come-out roll
  if (on) {
    for (const n of points) {
      const key = 'place' + n;
      if (!b0[key]) continue;
      if (sum === n) win(key, (b0[key] * place[n][0]) / place[n][1], false);
      else if (sum === 7) lose(key);
    }
    for (const n of [4, 6, 8, 10]) {
      const key = 'hard' + n;
      if (!b0[key]) continue;
      if (sum === n && hard) win(key, b0[key] * HARDWAYS[n], false);
      else if (sum === 7 || sum === n) lose(key);
    }
  }

  const was = t.point;
  if (!was) {
    if (b0.pass) natural.includes(sum) ? win('pass', b0.pass) : craps.includes(sum) && lose('pass');
    if (b0.dont) sum === 2 || sum === 3 ? win('dont', b0.dont) : sum === 12 ? push('dont') : (sum === 7 || sum === 11) && lose('dont');
    if (points.includes(sum)) t.point = sum;
  } else if (sum === was || sum === 7) {
    const made = sum === was, [x, y] = odds[was];
    if (b0.passOdds) made ? win('passOdds', (b0.passOdds * x) / y) : lose('passOdds');
    if (b0.dontOdds) made ? lose('dontOdds') : win('dontOdds', (b0.dontOdds * y) / x);
    if (b0.pass) made ? win('pass', b0.pass) : lose('pass');
    if (b0.dont) made ? lose('dont') : win('dont', b0.dont);
    t.point = 0;
  }
  return { events, back, sum, seven: was > 0 && sum === 7, made: was > 0 && sum === was };
}
