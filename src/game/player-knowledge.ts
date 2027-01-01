import { ApplicationError } from '@/common';
import {
  KnowledgeReasons,
  Phases,
  Roles,
  RoleSides,
  type TKnowledgeReason,
  type TRole,
  type TSide,
} from '@/constants';
import { type IKnownPlayer, type IPlayer, type IPlayerReveal, type TGameState } from './types';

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

  /** Public. In the order of `Roles`, never of the seats, which would tell who has what. */
  static getRolesInPlay(opts: { players: readonly IPlayer[] }): TRole[] {
    const dealt = new Set(
      opts.players.map((player) => {
        return player.role;
      }),
    );

    return Roles.values().filter((role) => {
      return dealt.has(role);
    });
  }

  /** The viewer's own card. */
  static resolveOwn(opts: { players: readonly IPlayer[]; playerId: string }): {
    role: TRole;
    side: TSide;
  } {
    const player = opts.players.find((candidate) => {
      return candidate.id === opts.playerId;
    });

    if (!player) {
      throw ApplicationError.getError({
        message: '[PlayerKnowledge.resolveOwn] unknown player | pass the id of a seated player',
      });
    }

    return { role: player.role, side: RoleSides.BY_ROLE[player.role] };
  }

  /** The side of the player the Lady looked at. Show it to the holder only. */
  static resolveLadySide(opts: { state: TGameState }): TSide {
    const { state } = opts;
    const target =
      state.phase === Phases.LADY_RESULT
        ? state.players.find((player) => {
            return player.id === state.targetId;
          })
        : undefined;

    if (!target) {
      throw ApplicationError.getError({
        message: '[PlayerKnowledge.resolveLadySide] no Lady result | call it in LADY_RESULT only',
      });
    }

    return RoleSides.BY_ROLE[target.role];
  }

  /** Every role and card, once the game is over. */
  static resolveEnd(opts: { state: TGameState }): IPlayerReveal[] {
    const { state } = opts;

    if (state.phase !== Phases.FINISHED) {
      throw ApplicationError.getError({
        message: '[PlayerKnowledge.resolveEnd] the game is not over | call it in FINISHED only',
      });
    }

    return state.players.map((player) => {
      return {
        playerId: player.id,
        role: player.role,
        cards: state.quests.map((quest) => {
          return quest.cards[player.id] ?? null;
        }),
      };
    });
  }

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

    // With no Morgana to hide behind, Percival knows who Merlin is.
    const isMerlinCertain =
      sight.reason === KnowledgeReasons.MERLIN_OR_MORGANA &&
      opts.players.every((player) => {
        return player.role !== Roles.MORGANA;
      });
    const reason = isMerlinCertain ? KnowledgeReasons.MERLIN : sight.reason;

    return opts.players
      .filter((player) => {
        return player.id !== viewer.id && sight.roles.includes(player.role);
      })
      .map((player) => {
        return { playerId: player.id, reason };
      });
  }
}
