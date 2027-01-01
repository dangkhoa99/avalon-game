import { type TRole } from '@/constants';
import { type IPlayer, type ISeat } from '@/game';

export class GameBuilder {
  static buildSeats(opts: { count: number }): ISeat[] {
    return Array.from({ length: opts.count }, (_, index) => {
      return { id: `p${index}`, name: `Player ${index}` };
    });
  }

  /** Seat order follows `roles`; ids are `p0`, `p1`, ... */
  static buildPlayers(opts: { roles: readonly TRole[] }): IPlayer[] {
    const seats = this.buildSeats({ count: opts.roles.length });

    return opts.roles.map((role, index) => {
      return { ...seats[index], role };
    });
  }

  /** Mulberry32: a small seeded generator, so a failing game can be replayed. */
  static buildRng(opts: { seed: number }): () => number {
    let state = opts.seed;

    return () => {
      state = (state + 0x6d2b79f5) | 0;
      let mixed = Math.imul(state ^ (state >>> 15), state | 1);
      mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);

      return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
    };
  }
}
