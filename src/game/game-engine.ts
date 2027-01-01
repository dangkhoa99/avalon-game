import { ApplicationError } from '@/common';
import { ActionTypes, Phases, QuestLimits, Sides, type TPhase, WinReasons } from '@/constants';
import { QuestRules } from './quest-rules';
import { type IGameBase, type IProposal, type TGameAction, type TGameState } from './types';

type TStateIn<Phase extends TPhase> = Extract<TGameState, { phase: Phase }>;

export class GameEngine {
  /** Returns a new state and leaves the given one untouched. A wrong action throws. */
  static reduce(opts: { state: TGameState; action: TGameAction }): TGameState {
    const { state, action } = opts;

    switch (action.type) {
      case ActionTypes.CONFIRM_REVEAL: {
        if (state.phase !== Phases.REVEAL) {
          return this.refuse({ reason: 'not in the reveal' });
        }

        return this.confirmReveal({ state, playerId: action.playerId });
      }
      case ActionTypes.PROPOSE_TEAM: {
        if (state.phase !== Phases.TEAM) {
          return this.refuse({ reason: 'not choosing a team' });
        }

        return this.proposeTeam({ state, team: action.team });
      }
      case ActionTypes.SUBMIT_VOTES: {
        if (state.phase !== Phases.VOTE) {
          return this.refuse({ reason: 'not voting' });
        }

        return this.submitVotes({ state, votes: action.votes });
      }
      default: {
        return this.refuse({ reason: 'unknown action' });
      }
    }
  }

  private static refuse(opts: { reason: string }): never {
    throw ApplicationError.getError({
      message: `[GameEngine.reduce] ${opts.reason} | send an action the current state allows`,
    });
  }

  private static getBase(opts: { state: TGameState }): IGameBase {
    const { players, leaderIndex, quests } = opts.state;

    return { players, leaderIndex, quests };
  }

  private static isSeated(opts: { state: TGameState; playerId: string }): boolean {
    return opts.state.players.some((player) => {
      return player.id === opts.playerId;
    });
  }

  private static confirmReveal(opts: {
    state: TStateIn<typeof Phases.REVEAL>;
    playerId: string;
  }): TGameState {
    const { state, playerId } = opts;

    if (!this.isSeated(opts) || state.confirmedIds.includes(playerId)) {
      return this.refuse({ reason: 'unknown or already confirmed player' });
    }

    const confirmedIds = [...state.confirmedIds, playerId];

    if (confirmedIds.length === state.players.length) {
      return { ...this.getBase(opts), phase: Phases.TEAM };
    }

    return { ...state, confirmedIds };
  }

  private static proposeTeam(opts: {
    state: TStateIn<typeof Phases.TEAM>;
    team: readonly string[];
  }): TGameState {
    const { state, team } = opts;
    const isSeatedTeam = team.every((playerId) => {
      return this.isSeated({ state, playerId });
    });

    if (
      team.length !== QuestRules.getTeamSize(opts) ||
      new Set(team).size !== team.length ||
      !isSeatedTeam
    ) {
      return this.refuse({ reason: 'the team needs the exact number of seated players' });
    }

    return { ...this.getBase(opts), phase: Phases.VOTE, team: [...team] };
  }

  private static submitVotes(opts: {
    state: TStateIn<typeof Phases.VOTE>;
    votes: Readonly<Record<string, boolean>>;
  }): TGameState {
    const { state, votes } = opts;
    const isComplete =
      Object.keys(votes).length === state.players.length &&
      state.players.every((player) => {
        return Object.hasOwn(votes, player.id);
      });

    if (!isComplete) {
      return this.refuse({ reason: 'every player votes exactly once' });
    }

    const proposal: IProposal = {
      leaderId: state.players[state.leaderIndex].id,
      team: [...state.team],
      votes: { ...votes },
    };
    const questIndex = QuestRules.getQuestIndex(opts);
    const quests = state.quests.map((quest, index) => {
      return index === questIndex ? { proposals: [...quest.proposals, proposal] } : quest;
    });
    const base: IGameBase = { ...this.getBase(opts), quests };

    if (QuestRules.isApproved({ proposal })) {
      return { ...base, phase: Phases.QUEST };
    }

    if (
      QuestRules.getRejectedCount({ state: { ...state, quests } }) >= QuestLimits.MAX_REJECTIONS
    ) {
      return {
        ...base,
        phase: Phases.FINISHED,
        winner: Sides.EVIL,
        reason: WinReasons.FIVE_REJECTIONS,
      };
    }

    const leaderIndex = (state.leaderIndex + 1) % state.players.length;

    return { ...base, leaderIndex, phase: Phases.TEAM };
  }
}
