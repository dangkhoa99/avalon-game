import { ActionTypes, Phases } from '@/constants';
import { EngineRules } from './engine-rules';
import { LadyEngine } from './lady-engine';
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
        if (state.phase === Phases.QUEST_RESULT) {
          return QuestEngine.continueGame({ state });
        }

        if (state.phase === Phases.LADY_RESULT) {
          return LadyEngine.continueGame({ state });
        }

        return EngineRules.refuse({ reason: 'no result to leave' });
      }
      case ActionTypes.USE_LADY: {
        if (state.phase !== Phases.LADY) {
          return EngineRules.refuse({ reason: 'not the turn of the Lady' });
        }

        return LadyEngine.nameTarget({ state, playerId: action.playerId });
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
