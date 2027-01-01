import { ActionTypes, Phases, Roles, RoleSides, Sides, type TSide } from '@/constants';
import { type TGameState } from '@/game';
import { GamePlay } from './game-play';

/** Games stopped at a given point, built with the engine's own helpers. */
export class States {
  static inTeam(opts: { count?: number; hasLady?: boolean } = {}): TGameState {
    const { count = 7, hasLady = false } = opts;

    return GamePlay.revealAll({ state: GamePlay.create({ count, hasLady }) });
  }

  /** The last quest of `fails` is over and its cards not yet left behind. */
  static inResult(opts: { fails: number[]; hasLady?: boolean }): TGameState {
    const earlier = opts.fails.slice(0, -1);
    const last = opts.fails[opts.fails.length - 1];
    let state = GamePlay.playQuests({ state: this.inTeam(opts), fails: earlier });

    if (state.phase === Phases.LADY) {
      state = this.passLady({ state });
    }

    return GamePlay.playQuest({ state, fails: last });
  }

  /** Names the first player she may look at, then moves on. */
  static passLady(opts: { state: TGameState }): TGameState {
    const playerId = GamePlay.getNameable(opts);
    const result = GamePlay.reduce({
      state: opts.state,
      action: { type: ActionTypes.USE_LADY, playerId },
    });

    return GamePlay.reduce({ state: result, action: { type: ActionTypes.CONTINUE } });
  }

  static inLady(): TGameState {
    return GamePlay.playQuests({ state: this.inTeam({ hasLady: true }), fails: [0, 1] });
  }

  static inLadyResult(opts: { side: TSide }): TGameState {
    const state = this.inLady();
    const ids = GamePlay.getIds({ state, side: opts.side });
    const targetId = ids.find((playerId) => {
      return playerId !== state.lady?.firstHolderId;
    });

    return GamePlay.reduce({
      state,
      action: { type: ActionTypes.USE_LADY, playerId: targetId ?? '' },
    });
  }

  static inAssassination(): TGameState {
    return GamePlay.playQuests({ state: this.inTeam({ count: 7 }), fails: [0, 0, 0] });
  }

  static getEvilAlly(opts: { state: TGameState }): string {
    const ally = opts.state.players.find((player) => {
      return RoleSides.BY_ROLE[player.role] === Sides.EVIL && player.role !== Roles.ASSASSIN;
    });

    return ally?.id ?? '';
  }

  static assassinate(opts: { playerId: string; state?: TGameState }): TGameState {
    return GamePlay.reduce({
      state: opts.state ?? this.inAssassination(),
      action: { type: ActionTypes.ASSASSINATE, playerId: opts.playerId },
    });
  }

  static inFiveRejections(): TGameState {
    let state = this.inTeam();

    for (let round = 0; round < 5; round += 1) {
      state = GamePlay.vote({ state: GamePlay.propose({ state }), approvals: 0 });
    }

    return state;
  }

  static inThreeFails(): TGameState {
    return GamePlay.playQuests({ state: this.inTeam(), fails: [1, 1, 1] });
  }
}
