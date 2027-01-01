import { ActionTypes, Phases } from '@/constants';
import { EngineRules } from './engine-rules';
import { QuestEngine } from './quest-engine';
import { TeamEngine } from './team-engine';
import { type TGameAction, type TGameState } from './types';

export class GameEngine {
  /** Returns a new state and leaves the given one untouched. A wrong action throws. */
  static reduce(opts: { state: TGameState; action: TGameAction }): TGameState {
    const { state, action } = opts;

    switch (action.type) {
      case ActionTypes.CONFIRM_REVEAL: {
        if (state.phase !== Phases.REVEAL) {
          return EngineRules.refuse({ reason: 'not in the reveal' });
        }

        return TeamEngine.confirmReveal({ state, playerId: action.playerId });
      }
      case ActionTypes.PROPOSE_TEAM: {
        if (state.phase !== Phases.TEAM) {
          return EngineRules.refuse({ reason: 'not choosing a team' });
        }

        return TeamEngine.proposeTeam({ state, team: action.team });
      }
      case ActionTypes.SUBMIT_VOTES: {
        if (state.phase !== Phases.VOTE) {
          return EngineRules.refuse({ reason: 'not voting' });
        }

        return TeamEngine.submitVotes({ state, votes: action.votes });
      }
      case ActionTypes.PLAY_CARD: {
        if (state.phase !== Phases.QUEST) {
          return EngineRules.refuse({ reason: 'not on a quest' });
        }

        return QuestEngine.playCard({ state, playerId: action.playerId, card: action.card });
      }
      case ActionTypes.CONTINUE: {
        if (state.phase !== Phases.QUEST_RESULT) {
          return EngineRules.refuse({ reason: 'no quest result to leave' });
        }

        return QuestEngine.continueGame({ state });
      }
      case ActionTypes.ASSASSINATE: {
        if (state.phase !== Phases.ASSASSINATION) {
          return EngineRules.refuse({ reason: 'not assassinating' });
        }

        return QuestEngine.assassinate({ state, playerId: action.playerId });
      }
      default: {
        return EngineRules.refuse({ reason: 'unknown action' });
      }
    }
  }
}
