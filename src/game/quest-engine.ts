import {
  LadySchedule,
  Phases,
  QuestLimits,
  Roles,
  Sides,
  type TQuestCard,
  WinReasons,
} from '@/constants';
import { AssassinationRules } from './assassination-rules';
import { EngineRules } from './engine-rules';
import { QuestRules } from './quest-rules';
import { type TGameState, type TStateIn } from './types';

/** The quest, quest result and assassination phases. `GameEngine` has already checked the phase. */
export class QuestEngine {
  static playCard(opts: {
    state: TStateIn<typeof Phases.QUEST>;
    playerId: string;
    card: TQuestCard;
  }): TGameState {
    const { state, playerId, card } = opts;

    if (!QuestRules.canPlay(opts)) {
      return EngineRules.refuse({ reason: 'this player may not play this card' });
    }

    const questIndex = QuestRules.getQuestIndex(opts);
    const quests = state.quests.map((quest, index) => {
      if (index !== questIndex) {
        return quest;
      }

      const cards: Record<string, TQuestCard> = { ...quest.cards, [playerId]: card };

      return { ...quest, cards };
    });
    const next: TGameState = { ...state, quests };

    if (QuestRules.getFailCount({ state: next, questIndex }) === null) {
      return next;
    }

    return { ...EngineRules.getBase({ state: next }), phase: Phases.QUEST_RESULT };
  }

  static continueGame(opts: { state: TStateIn<typeof Phases.QUEST_RESULT> }): TGameState {
    const { state } = opts;
    const base = EngineRules.getBase(opts);
    const score = QuestRules.getScore(opts);

    if (score.failed >= QuestLimits.QUESTS_TO_DECIDE) {
      return {
        ...base,
        phase: Phases.FINISHED,
        winner: Sides.EVIL,
        reason: WinReasons.THREE_FAILED_QUESTS,
      };
    }

    if (score.succeeded >= QuestLimits.QUESTS_TO_DECIDE) {
      return { ...base, phase: Phases.ASSASSINATION };
    }

    if (state.lady && LadySchedule.QUEST_INDEXES.includes(QuestRules.getQuestIndex(opts))) {
      return { ...base, phase: Phases.LADY };
    }

    return EngineRules.startNextQuest(opts);
  }

  static assassinate(opts: {
    state: TStateIn<typeof Phases.ASSASSINATION>;
    playerId: string;
  }): TGameState {
    const target = opts.state.players.find((player) => {
      return player.id === opts.playerId;
    });

    if (!target || !AssassinationRules.canName(opts)) {
      return EngineRules.refuse({ reason: 'name a seated player other than the Assassin' });
    }

    const isMerlin = target.role === Roles.MERLIN;

    return {
      ...EngineRules.getBase(opts),
      phase: Phases.FINISHED,
      winner: isMerlin ? Sides.EVIL : Sides.GOOD,
      reason: isMerlin ? WinReasons.MERLIN_ASSASSINATED : WinReasons.MERLIN_SURVIVED,
      targetId: target.id,
    };
  }
}
