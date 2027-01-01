import { Phases, type TOptionalRole } from '@/constants';
import { RoleDealer } from './role-dealer';
import { type ISeat, type TGameState } from './types';

export class GameCreator {
  static create(opts: {
    seats: readonly ISeat[];
    optionalRoles: readonly TOptionalRole[];
    rng: () => number;
  }): TGameState {
    const players = RoleDealer.deal(opts);

    return {
      phase: Phases.REVEAL,
      confirmedIds: [],
      players,
      leaderIndex: Math.floor(opts.rng() * players.length),
      quests: [{ proposals: [], cards: {} }],
    };
  }
}
