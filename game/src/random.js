// A seeded generator (xmur3 hashing into mulberry32) so a map, a tide and a run deal the same
// way every time the same seed is used: the screenshots and the tests depend on that.

export function hashSeed(text) {
  let h = 1779033703 ^ text.length;
  for (let index = 0; index < text.length; index += 1) {
    h = Math.imul(h ^ text.charCodeAt(index), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function finish() {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  };
}

export function createRandom(seed) {
  let a = (typeof seed === 'string' ? hashSeed(seed)() : seed) | 0;
  function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  random.int = (low, high) => low + Math.floor(random() * (high - low + 1));
  random.pick = (list) => list[Math.floor(random() * list.length)];
  random.chance = (share) => random() < share;
  random.shuffle = (list) => {
    const copy = list.slice();
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const other = Math.floor(random() * (index + 1));
      [copy[index], copy[other]] = [copy[other], copy[index]];
    }
    return copy;
  };
  return random;
}

/** A stable number in [0,1) from a cell and a salt: decoration that never shimmers between frames. */
export function cellNoise(col, row, salt) {
  let h = Math.imul(col + 374761393, 668265263) ^ Math.imul(row + 1274126177, 2246822519) ^ Math.imul(salt + 1, 3266489917);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
