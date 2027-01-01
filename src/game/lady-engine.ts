import { Phases } from '@/constants';
import { EngineRules } from './engine-rules';
import { LadyRules } from './lady-rules';
import { QuestRules } from './quest-rules';
import { type TGameState, type TStateIn } from './types';

/** The Lady of the Lake phases. `GameEngine` has already checked the phase. */
export class LadyEngine {
  static nameTarget(opts: { state: TStateIn<typeof Phases.LADY>; playerId: string }): TGameState {
    if (!LadyRules.canName(opts)) {
      return EngineRules.refuse({ reason: 'name a player who has never held the Lady' });
    }

    return {
      ...EngineRules.getBase(opts),
      phase: Phases.LADY_RESULT,
      targetId: opts.playerId,
    };
  }

  /** Records the use, which also hands her to the named player. */
  static continueGame(opts: { state: TStateIn<typeof Phases.LADY_RESULT> }): TGameState {
    const { state } = opts;
    const { lady } = state;
    const holderId = LadyRules.getHolderId(opts);

    if (!lady || holderId === null) {
      return EngineRules.refuse({ reason: 'the Lady is not in play' });
    }

    const use = {
      questIndex: QuestRules.getQuestIndex(opts),
      holderId,
      targetId: state.targetId,
    };
    const next: TGameState = { ...state, lady: { ...lady, uses: [...lady.uses, use] } };

    return EngineRules.startNextQuest({ state: next });
  }
}
