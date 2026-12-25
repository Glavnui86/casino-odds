// Buffered: one getRandomValues call per number would make long simulations crawl.
const buf = new Uint32Array(4096);
let pos = buf.length, source = next;

function next() {
  if (pos === buf.length) { crypto.getRandomValues(buf); pos = 0; }
  return buf[pos++];
}

/** Unbiased integer from 0 to n-1. */
export function randInt(n) {
  const limit = 0x100000000 - (0x100000000 % n); // reject the tail, a plain modulo would favour small numbers
  let x;
  do x = source(); while (x >= limit);
  return x % n;
}

export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = randInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** The same numbers for the same words, only while `fn` runs. For the questions of the day, never for a game. */
export function seeded(words, fn) {
  let s = [...words].reduce((a, c) => Math.imul(a ^ c.codePointAt(0), 16777619), 2166136261);
  source = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0; };
  try { return fn(); } finally { source = next; }
}
