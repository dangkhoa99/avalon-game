import { ApplicationError } from '@/common';
import {
  ActionTypes,
  Phases,
  QuestCards,
  RoleSides,
  Sides,
  type TOptionalRole,
  type TRole,
  type TSide,
} from '@/constants';
import {
  GameCreator,
  GameEngine,
  LadyRules,
  QuestRules,
  type TGameAction,
  type TGameState,
} from '@/game';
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

  static create(opts: {
    count: number;
    seed?: number;
    optionalRoles?: readonly TOptionalRole[];
    hasLady?: boolean;
  }): TGameState {
    return this.freeze(
      GameCreator.create({
        seats: GameBuilder.buildSeats({ count: opts.count }),
        optionalRoles: opts.optionalRoles ?? [],
        hasLady: opts.hasLady,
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

  static propose(opts: { state: TGameState; team?: readonly string[] }): TGameState {
    const team = opts.team ?? this.getTeam(opts);
    const action: TGameAction = { type: ActionTypes.PROPOSE_TEAM, team };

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

  static getIds(opts: { state: TGameState; side: TSide }): string[] {
    return opts.state.players
      .filter((player) => {
        return RoleSides.BY_ROLE[player.role] === opts.side;
      })
      .map((player) => {
        return player.id;
      });
  }

  static getId(opts: { state: TGameState; role: TRole }): string {
    const found = opts.state.players.find((player) => {
      return player.role === opts.role;
    });

    return found?.id ?? '';
  }

  /** From the team phase: an approved team with `fails` evil players who all play Fail. */
  static startQuest(opts: { state: TGameState; fails: number }): TGameState {
    const evil = this.getIds({ state: opts.state, side: Sides.EVIL }).slice(0, opts.fails);
    const good = this.getIds({ state: opts.state, side: Sides.GOOD });
    const team = [...evil, ...good].slice(0, QuestRules.getTeamSize(opts));
    const proposed = this.propose({ state: opts.state, team });

    return this.vote({ state: proposed, approvals: opts.state.players.length });
  }

  static playQuest(opts: { state: TGameState; fails: number }): TGameState {
    let state = this.startQuest(opts);
    const team = QuestRules.getTeam({ state });
    const evil = this.getIds({ state, side: Sides.EVIL }).slice(0, opts.fails);

    for (const playerId of team) {
      const card = evil.includes(playerId) ? QuestCards.FAIL : QuestCards.SUCCESS;
      state = this.reduce({ state, action: { type: ActionTypes.PLAY_CARD, playerId, card } });
    }

    return state;
  }

  static getNameable(opts: { state: TGameState }): string {
    const target = opts.state.players.find((player) => {
      return LadyRules.canName({ state: opts.state, playerId: player.id });
    });

    return target?.id ?? '';
  }

  /** Names the first player the Lady may look at, then moves on. */
  static useLady(opts: { state: TGameState }): TGameState {
    const action: TGameAction = { type: ActionTypes.USE_LADY, playerId: this.getNameable(opts) };
    const result = this.reduce({ state: opts.state, action });

    return this.reduce({ state: result, action: { type: ActionTypes.CONTINUE } });
  }

  /** One entry per quest, from the team phase; stops wherever the last quest leads. */
  static playQuests(opts: { state: TGameState; fails: readonly number[] }): TGameState {
    let { state } = opts;

    for (const fails of opts.fails) {
      if (state.phase === Phases.LADY) {
        state = this.useLady({ state });
      }

      if (state.phase !== Phases.TEAM) {
        throw ApplicationError.getError({
          message: `[GamePlay.playQuests] no team in ${state.phase}`,
        });
      }

      const result = this.playQuest({ state, fails });
      state = this.reduce({ state: result, action: { type: ActionTypes.CONTINUE } });
    }

    return state;
  }
}
