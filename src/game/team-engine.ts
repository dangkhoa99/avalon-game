import { Phases, QuestLimits, Sides, WinReasons } from '@/constants';
import { EngineRules } from './engine-rules';
import { QuestRules } from './quest-rules';
import { type IGameBase, type IProposal, type TGameState, type TStateIn } from './types';

/** The reveal, team and vote phases. `GameEngine` has already checked the phase. */
export class TeamEngine {
  static confirmReveal(opts: {
    state: TStateIn<typeof Phases.REVEAL>;
    playerId: string;
  }): TGameState {
    const { state, playerId } = opts;

    if (!EngineRules.isSeated(opts) || state.confirmedIds.includes(playerId)) {
      return EngineRules.refuse({ reason: 'unknown or already confirmed player' });
    }

    const confirmedIds = [...state.confirmedIds, playerId];

    if (confirmedIds.length === state.players.length) {
      return { ...EngineRules.getBase(opts), phase: Phases.TEAM };
    }

    return { ...state, confirmedIds };
  }

  static proposeTeam(opts: {
    state: TStateIn<typeof Phases.TEAM>;
    team: readonly string[];
  }): TGameState {
    const { state, team } = opts;
    const isSeatedTeam = team.every((playerId) => {
      return EngineRules.isSeated({ state, playerId });
    });

    if (
      team.length !== QuestRules.getTeamSize(opts) ||
      new Set(team).size !== team.length ||
      !isSeatedTeam
    ) {
      return EngineRules.refuse({ reason: 'the team needs the exact number of seated players' });
    }

    return { ...EngineRules.getBase(opts), phase: Phases.VOTE, team: [...team] };
  }

  static submitVotes(opts: {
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
      return EngineRules.refuse({ reason: 'every player votes exactly once' });
    }

    const proposal: IProposal = {
      leaderId: state.players[state.leaderIndex].id,
      team: [...state.team],
      votes: { ...votes },
    };
    const questIndex = QuestRules.getQuestIndex(opts);
    const quests = state.quests.map((quest, index) => {
      return index === questIndex ? { ...quest, proposals: [...quest.proposals, proposal] } : quest;
    });
    const base: IGameBase = { ...EngineRules.getBase(opts), quests };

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
