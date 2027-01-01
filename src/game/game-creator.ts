import { ApplicationError } from '@/common';
import { Phases, type TOptionalRole } from '@/constants';
import { NameRules } from './name-rules';
import { RoleDealer } from './role-dealer';
import { type ISeat, type TGameState } from './types';

export class GameCreator {
  static create(opts: {
    seats: readonly ISeat[];
    optionalRoles: readonly TOptionalRole[];
    rng: () => number;
    hasLady?: boolean;
  }): TGameState {
    const names = opts.seats.map((seat) => {
      return seat.name;
    });
    const hasBadName = NameRules.getProblems({ names }).some((problems) => {
      return problems.length > 0;
    });

    if (hasBadName) {
      throw ApplicationError.getError({
        message: '[GameCreator.create] bad player name | check NameRules.getProblems first',
      });
    }

    const seats = opts.seats.map((seat) => {
      return { ...seat, name: NameRules.clean(seat) };
    });
    const players = RoleDealer.deal({ ...opts, seats });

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
