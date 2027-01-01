import { ApplicationError } from '@/common';
import { type IGameBase, type TGameState } from './types';

export class EngineRules {
  static refuse(opts: { reason: string }): never {
    throw ApplicationError.getError({
      message: `[GameEngine.reduce] ${opts.reason} | send an action the current state allows`,
    });
  }

  /** The fields every phase has, without the data of the current one. */
  static getBase(opts: { state: TGameState }): IGameBase {
    const { players, leaderIndex, quests } = opts.state;

    return { players, leaderIndex, quests };
  }

  static isSeated(opts: { state: TGameState; playerId: string }): boolean {
    return opts.state.players.some((player) => {
      return player.id === opts.playerId;
    });
  }
}
