import { ActionTypes } from '@/constants';
import { GameCreator, GameEngine, QuestRules, type TGameAction, type TGameState } from '@/game';
import { GameBuilder } from './game';

/** Every call freezes the state first, so a reducer that mutates its input throws. */
export class GamePlay {
  static freeze<Value>(value: Value): Value {
    if (typeof value === 'object' && value !== null) {
      const children: unknown[] = Object.values(value);

      for (const child of children) {
        this.freeze(child);
      }

      Object.freeze(value);
    }

    return value;
  }

  static create(opts: { count: number; seed?: number }): TGameState {
    return this.freeze(
      GameCreator.create({
        seats: GameBuilder.buildSeats({ count: opts.count }),
        optionalRoles: [],
        rng: GameBuilder.buildRng({ seed: opts.seed ?? 1 }),
      }),
    );
  }

  static reduce(opts: { state: TGameState; action: TGameAction }): TGameState {
    return this.freeze(GameEngine.reduce(opts));
  }

  static revealAll(opts: { state: TGameState }): TGameState {
    let { state } = opts;
    const { players } = state;

    for (const player of players) {
      const action: TGameAction = { type: ActionTypes.CONFIRM_REVEAL, playerId: player.id };
      state = this.reduce({ state, action });
    }

    return state;
  }

  static getTeam(opts: { state: TGameState }): string[] {
    const size = QuestRules.getTeamSize(opts);

    return opts.state.players.slice(0, size).map((player) => {
      return player.id;
    });
  }

  static propose(opts: { state: TGameState }): TGameState {
    const action: TGameAction = { type: ActionTypes.PROPOSE_TEAM, team: this.getTeam(opts) };

    return this.reduce({ state: opts.state, action });
  }

  /** The first `approvals` seats approve, the others reject. */
  static buildVotes(opts: { state: TGameState; approvals: number }): Record<string, boolean> {
    return Object.fromEntries(
      opts.state.players.map((player, index) => {
        return [player.id, index < opts.approvals];
      }),
    );
  }

  static vote(opts: { state: TGameState; approvals: number }): TGameState {
    const action: TGameAction = { type: ActionTypes.SUBMIT_VOTES, votes: this.buildVotes(opts) };

    return this.reduce({ state: opts.state, action });
  }
}
