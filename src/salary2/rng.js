// Seeded randomness. Nothing in the salary engine reads Math.random or the clock.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Mixes two unsigned 32-bit integers into one. Used to give every step of a run its own stream.
export function hash32(a, b) {
  let h = (a >>> 0) ^ Math.imul((b >>> 0) + 0x9E3779B9, 0x85EBCA6B);
  h ^= h >>> 16; h = Math.imul(h, 0x7FEB352D);
  h ^= h >>> 15; h = Math.imul(h, 0x846CA68B);
  h ^= h >>> 16;
  return h >>> 0;
}
export const pick = (list, rand) => list[Math.floor(rand() * list.length)];
// Fisher-Yates. Returns a new array.
export function shuffle(list, rand) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
