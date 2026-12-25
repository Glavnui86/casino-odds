# casino-odds

Rules and exact odds of casino table games in plain JavaScript. No dependencies, no build step, works in Node and in the browser.

These are the modules behind [Free Casino Lounge](https://freecasinolounge.com/), a free site for practising table games without money. You can see most of them at work there.

```js
import { parse, equity, blackjack, videoPoker, risk, dice } from './index.mjs';
```

## Poker: who is ahead

```js
const t = equity.exact({ hands: [parse('Js Ts'), parse('Ad Kc')], board: parse('9s 8s 2h') });
t.n;                 // 990 boards can still come
t.win[0] / t.n;      // 0.697, the draw is ahead of ace-king
```

An empty list stands for unknown cards. There are too many cases to count then, so take a sample:

```js
const s = equity.sample({ hands: [parse('As Ah'), []], board: [] }, 100000);
s.share[0] / s.n;    // about 0.85
```

## Blackjack: the average result of every move

The engine draws without replacement, so it knows how many decks there are and which cards are gone.

```js
const six = blackjack.engine(6, 0);   // 6 decks, the dealer stands on soft 17
six.moves(10, 6, 10, 1);              // 10-6 against a ten, double after split allowed
// { S: -0.5410, H: -0.5347, D: -1.0694 }   surrender costs 0.5, so give up if the table lets you
```

Results are per unit bet, after the dealer has checked for blackjack. An ace is 11.

## Video poker: what to hold

```js
const best = videoPoker.analyse(parse('Ks Qs Js Ts Tc'))[0];   // 9/6 Jacks or Better
best.mask;   // 15: hold cards 1 to 4 (one bit for each card)
best.ev;     // 19.68 credits for each credit bet
```

## Risk of ruin

```js
const r = risk.risk('blackjack', 300);   // also: red, red00, number, pass, player, banker, poker
r.ruin[50 * r.k];                        // 0.013, broke within 300 hands with 50 bets
risk.enough(r, 0.05);                    // 40 bets keep the risk at or below 5%
```

The blackjack figures come from 54 million simulated hands of book play. The other games are exact.

## Dice, roulette, craps

```js
dice.sumChance(3, 6, 'least', 15);   // 0.0926, three dice show 15 or more
dice.triesFor(1 / 36, 0.5);          // 25 rolls for an even chance of a double six
roulette.runSession({ system: 'martingale', wheel: 'european', bankroll: 1000, base: 10, limit: 500, spins: 200 });
```

`craps.resolve(table, [d1, d2])` settles pass and don’t pass with odds, place bets, hardways, the field, any seven and any craps. `baccarat`, `threeCard`, `holdem` (Ultimate Texas Hold'em) and `sicBo` hold the drawing rules and pay tables.

## Cards

A card is a number from 0 to 51: `suit * 13 + rank`, ace = 0, suits in the order spades, hearts, diamonds, clubs. `parse('As Td')` makes them from text.

## What it is not

It is not a system to beat a casino. Almost every bet here has a negative average, and the code shows by how much.

## Tests

```
npm test
```

MIT licence.
