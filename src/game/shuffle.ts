export class Shuffle {
  /** Fisher-Yates: every order is equally likely. Returns a new array. */
  static run<Item>(opts: { items: readonly Item[]; rng: () => number }): Item[] {
    const result = [...opts.items];

    for (let last = result.length - 1; last > 0; last -= 1) {
      const picked = Math.floor(opts.rng() * (last + 1));
      [result[last], result[picked]] = [result[picked], result[last]];
    }

    return result;
  }
}
