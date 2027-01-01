import { ApplicationError } from '@/common';
import { KnowledgeReasons, Roles, type TKnowledgeReason, type TRole } from '@/constants';
import { type IKnownPlayer, type IPlayer } from './types';

interface ISight {
  reason: TKnowledgeReason;
  roles: readonly TRole[];
}

/** The only place that decides who sees whom. */
export class PlayerKnowledge {
  private static readonly FELLOW_EVIL: ISight = {
    reason: KnowledgeReasons.FELLOW_EVIL,
    roles: [Roles.ASSASSIN, Roles.MORGANA, Roles.MORDRED, Roles.MINION],
  };

  private static readonly SIGHT_BY_ROLE: Record<TRole, ISight | null> = {
    [Roles.MERLIN]: {
      reason: KnowledgeReasons.EVIL,
      roles: [Roles.ASSASSIN, Roles.MORGANA, Roles.OBERON, Roles.MINION],
    },
    [Roles.PERCIVAL]: {
      reason: KnowledgeReasons.MERLIN_OR_MORGANA,
      roles: [Roles.MERLIN, Roles.MORGANA],
    },
    [Roles.SERVANT]: null,
    [Roles.ASSASSIN]: this.FELLOW_EVIL,
    [Roles.MORGANA]: this.FELLOW_EVIL,
    [Roles.MORDRED]: this.FELLOW_EVIL,
    [Roles.OBERON]: null,
    [Roles.MINION]: this.FELLOW_EVIL,
  };

  /**
   * In seat order. Roles are dealt at random over the seats, so the order tells nothing
   * about Percival's two candidates and stays the same for the whole game.
   */
  static resolve(opts: { players: readonly IPlayer[]; playerId: string }): IKnownPlayer[] {
    const viewer = opts.players.find((player) => {
      return player.id === opts.playerId;
    });

    if (!viewer) {
      throw ApplicationError.getError({
        message: '[PlayerKnowledge.resolve] unknown player | pass the id of a seated player',
      });
    }

    const sight = this.SIGHT_BY_ROLE[viewer.role];

    if (!sight) {
      return [];
    }

    return opts.players
      .filter((player) => {
        return player.id !== viewer.id && sight.roles.includes(player.role);
      })
      .map((player) => {
        return { playerId: player.id, reason: sight.reason };
      });
  }
}
