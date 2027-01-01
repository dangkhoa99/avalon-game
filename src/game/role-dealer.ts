import { type TOptionalRole } from '@/constants';
import { RoleSetup } from './role-setup';
import { Shuffle } from './shuffle';
import { type IPlayer, type ISeat } from './types';

export class RoleDealer {
  /** Keeps the seat order; only the roles are shuffled. */
  static deal(opts: {
    seats: readonly ISeat[];
    optionalRoles: readonly TOptionalRole[];
    rng: () => number;
  }): IPlayer[] {
    const roles = RoleSetup.getRoles({
      playerCount: opts.seats.length,
      optionalRoles: opts.optionalRoles,
    });
    const shuffled = Shuffle.run({ items: roles, rng: opts.rng });

    return opts.seats.map((seat, index) => {
      return { ...seat, role: shuffled[index] };
    });
  }
}
