import { ConstClass, type TConstValue } from '@/common';
import { Roles, type TOptionalRole } from './roles';

export interface IPlayerCountRule {
  good: number;
  evil: number;
  /** One entry per quest. */
  teamSizes: readonly number[];
  /** Fail cards that make each quest fail. */
  failsNeeded: readonly number[];
  defaultRoles: readonly TOptionalRole[];
}

export class PlayerCountRules {
  static readonly BY_PLAYER_COUNT: Partial<Record<number, IPlayerCountRule>> = {
    5: {
      good: 3,
      evil: 2,
      teamSizes: [2, 3, 2, 3, 3],
      failsNeeded: [1, 1, 1, 1, 1],
      defaultRoles: [Roles.PERCIVAL, Roles.MORGANA],
    },
    6: {
      good: 4,
      evil: 2,
      teamSizes: [2, 3, 4, 3, 4],
      failsNeeded: [1, 1, 1, 1, 1],
      defaultRoles: [Roles.PERCIVAL, Roles.MORGANA],
    },
    7: {
      good: 4,
      evil: 3,
      teamSizes: [2, 3, 3, 4, 4],
      failsNeeded: [1, 1, 1, 2, 1],
      defaultRoles: [Roles.PERCIVAL, Roles.MORGANA, Roles.MORDRED],
    },
    8: {
      good: 5,
      evil: 3,
      teamSizes: [3, 4, 4, 5, 5],
      failsNeeded: [1, 1, 1, 2, 1],
      defaultRoles: [Roles.PERCIVAL, Roles.MORGANA, Roles.MORDRED],
    },
    9: {
      good: 6,
      evil: 3,
      teamSizes: [3, 4, 4, 5, 5],
      failsNeeded: [1, 1, 1, 2, 1],
      defaultRoles: [Roles.PERCIVAL, Roles.MORGANA, Roles.MORDRED],
    },
    10: {
      good: 6,
      evil: 4,
      teamSizes: [3, 4, 4, 5, 5],
      failsNeeded: [1, 1, 1, 2, 1],
      defaultRoles: [Roles.PERCIVAL, Roles.MORGANA, Roles.MORDRED, Roles.OBERON],
    },
  };
}

export class SetupProblems extends ConstClass {
  static readonly PLAYER_COUNT = 'PLAYER_COUNT';
  static readonly TOO_MANY_EVIL_ROLES = 'TOO_MANY_EVIL_ROLES';
}

export type TSetupProblem = TConstValue<typeof SetupProblems>;

/** The rulebook only advises against these; a game is dealt all the same. */
export class SetupAdvices extends ConstClass {
  static readonly MORGANA_WITHOUT_PERCIVAL = 'MORGANA_WITHOUT_PERCIVAL';
  static readonly PERCIVAL_NEEDS_MORDRED_OR_MORGANA = 'PERCIVAL_NEEDS_MORDRED_OR_MORGANA';
}

export type TSetupAdvice = TConstValue<typeof SetupAdvices>;

export class KnowledgeReasons extends ConstClass {
  static readonly EVIL = 'EVIL';
  /** Percival without Morgana in the game: the one player seen is Merlin. */
  static readonly MERLIN = 'MERLIN';
  static readonly MERLIN_OR_MORGANA = 'MERLIN_OR_MORGANA';
  static readonly FELLOW_EVIL = 'FELLOW_EVIL';
}

export type TKnowledgeReason = TConstValue<typeof KnowledgeReasons>;

export class WinReasons extends ConstClass {
  static readonly FIVE_REJECTIONS = 'FIVE_REJECTIONS';
  static readonly THREE_FAILED_QUESTS = 'THREE_FAILED_QUESTS';
  static readonly MERLIN_ASSASSINATED = 'MERLIN_ASSASSINATED';
  static readonly MERLIN_SURVIVED = 'MERLIN_SURVIVED';
}

export type TWinReason = TConstValue<typeof WinReasons>;

export class QuestCards extends ConstClass {
  static readonly SUCCESS = 'SUCCESS';
  static readonly FAIL = 'FAIL';
}

export type TQuestCard = TConstValue<typeof QuestCards>;

export class LadySchedule {
  /** She comes after quests 2, 3 and 4, counted from 0 here. */
  static readonly QUEST_INDEXES: readonly number[] = [1, 2, 3];
}

export class QuestLimits {
  /** This many quests of one kind decide which way the game goes. */
  static readonly QUESTS_TO_DECIDE = 3;

  /** This many rejected teams in one quest and Evil wins. */
  static readonly MAX_REJECTIONS = 5;
}

export class NameProblems extends ConstClass {
  static readonly EMPTY = 'EMPTY';
  static readonly TOO_LONG = 'TOO_LONG';
  static readonly DUPLICATE = 'DUPLICATE';
}

export type TNameProblem = TConstValue<typeof NameProblems>;

export class NameLimits {
  /** Graphemes, spaces included. */
  static readonly MAX_LENGTH = 14;
}
