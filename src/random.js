export function createRandom(seed = Date.now()) {
  let state = seed >>> 0;

  return {
    next() {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 4294967296;
    },

    int(min, max) {
      if (
        typeof min !== 'number' ||
        typeof max !== 'number' ||
        !Number.isInteger(min) ||
        !Number.isInteger(max) ||
        max < min
      ) {
        throw new RangeError('min and max must be finite integers with max >= min');
      }

      return Math.floor(this.next() * (max - min + 1)) + min;
    },

    pick(items) {
      if (!Array.isArray(items) || items.length === 0) {
        throw new RangeError('items must be a non-empty array');
      }

      return items[this.int(0, items.length - 1)];
    }
  };
}
