import { ApplicationError } from '@/common';
import { Phases } from '@/constants';
import { type IGameBase, type TGameState } from './types';

export class EngineRules {
  static refuse(opts: { reason: string }): never {
    throw ApplicationError.getError({
      message: `[GameEngine.reduce] ${opts.reason} | send an action the current state allows`,
    });
  }

  /** The fields every phase has, without the data of the current one. */
  static getBase(opts: { state: TGameState }): IGameBase {
    const { players, leaderIndex, quests, lady } = opts.state;

    return { players, leaderIndex, quests, lady };
  }

  /** The next quest's team phase, with the next leader. */
  static startNextQuest(opts: { state: TGameState }): TGameState {
    const { state } = opts;

    return {
      ...this.getBase(opts),
      phase: Phases.TEAM,
      leaderIndex: (state.leaderIndex + 1) % state.players.length,
      quests: [...state.quests, { proposals: [], cards: {} }],
    };
  }

  static isSeated(opts: { state: TGameState; playerId: string }): boolean {
    return opts.state.players.some((player) => {
      return player.id === opts.playerId;
    });
  }
}
