import { Phases } from '@/constants';
import { QuestRules, type TGameState } from '@/game';

/** What the screens read off a game; every rule comes from the engine. */
export class TableView {
  static getName(opts: { state: TGameState; playerId: string }): string {
    const player = opts.state.players.find((candidate) => {
      return candidate.id === opts.playerId;
    });

    return player?.name ?? '';
  }

  static getLeaderName(opts: { state: TGameState }): string {
    return opts.state.players[opts.state.leaderIndex].name;
  }

  /** The props of the quest track. */
  static getTrack(opts: { state: TGameState }) {
    const { state } = opts;

    return {
      playerCount: state.players.length,
      results: state.quests.map((_, questIndex) => {
        return QuestRules.isFailed({ state, questIndex });
      }),
      isRunning: state.phase !== Phases.FINISHED && state.phase !== Phases.ASSASSINATION,
    };
  }
}
