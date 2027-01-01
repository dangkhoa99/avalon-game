import { ConstClass, type TConstValue } from '@/common';

export class Phases extends ConstClass {
  static readonly REVEAL = 'REVEAL';
  static readonly TEAM = 'TEAM';
  static readonly VOTE = 'VOTE';
  static readonly QUEST = 'QUEST';
  static readonly QUEST_RESULT = 'QUEST_RESULT';
  static readonly LADY = 'LADY';
  static readonly LADY_RESULT = 'LADY_RESULT';
  static readonly ASSASSINATION = 'ASSASSINATION';
  static readonly FINISHED = 'FINISHED';
}

export type TPhase = TConstValue<typeof Phases>;
