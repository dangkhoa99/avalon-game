import { Phases, type TOptionalRole } from '@/constants';
import { RoleDealer } from './role-dealer';
import { type ISeat, type TGameState } from './types';

export class GameCreator {
  static create(opts: {
    seats: readonly ISeat[];
    optionalRoles: readonly TOptionalRole[];
    rng: () => number;
    hasLady?: boolean;
  }): TGameState {
    const players = RoleDealer.deal(opts);

    const leaderIndex = Math.floor(opts.rng() * players.length);
    // She starts on the right of the first leader: the seat before, wrapping round.
    const firstHolder = players[(leaderIndex + players.length - 1) % players.length];

    return {
      phase: Phases.REVEAL,
      confirmedIds: [],
      players,
      leaderIndex,
      quests: [{ proposals: [], cards: {} }],
      lady: opts.hasLady ? { firstHolderId: firstHolder.id, uses: [] } : null,
    };
  }
}
