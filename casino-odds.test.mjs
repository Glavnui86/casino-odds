// The numbers of README.md
import test from 'node:test';
import assert from 'node:assert/strict';
import { parse, equity, blackjack, videoPoker, risk, dice, roulette, craps, poker } from './index.mjs';

const near = (a, b, d = 0.0001) => assert.ok(Math.abs(a - b) < d, `${a} is not ${b}`);

test('Cards', () => {
  assert.deepEqual(parse('As 10h Td 2c'), [0, 22, 35, 40]);
  assert.throws(() => parse('1x'));
  assert.equal(poker.HAND_NAMES[poker.category(poker.score(parse('Ah Kh Qh Jh Th 2c 3d')))], 'Royal flush');
});
test('Poker equity', () => {
  const t = equity.exact({ hands: [parse('Js Ts'), parse('Ad Kc')], board: parse('9s 8s 2h') });
  assert.equal(t.n, 990); assert.equal(t.win[0], 690);
  const s = equity.sample({ hands: [parse('As Ah'), []], board: [] }, 100000); near(s.share[0] / s.n, 0.852, 0.01);
});
test('Blackjack', () => {
  const m = blackjack.engine(6, 0).moves(10, 6, 10, 1);
  near(m.S, -0.54095); near(m.H, -0.53468); near(m.D, -1.06935);
});
test('Video poker', () => {
  const [best] = videoPoker.analyse(parse('Ks Qs Js Ts Tc'));
  assert.equal(best.mask, 15); near(best.ev, 19.6809);
});
test('Risk of ruin', () => {
  const r = risk.risk('blackjack', 300);
  near(r.ruin[50 * r.k], 0.01303); assert.equal(risk.enough(r, 0.05), 40);
});
test('Dice, roulette, craps', () => {
  near(dice.sumChance(3, 6, 'least', 15), 20 / 216); assert.equal(dice.triesFor(1 / 36, 0.5), 25);
  const s = roulette.runSession({ system: 'martingale', wheel: 'european', bankroll: 1000, base: 10, limit: 500, spins: 200 });
  assert.ok(s.played <= 200 && s.final >= 0 && s.maxStake <= 500);
  assert.deepEqual(craps.ODDS[4], [2, 1]);
});
