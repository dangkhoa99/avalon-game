import { ConstClass, type TConstValue } from '@/common';

export class Phases extends ConstClass {
  static readonly REVEAL = 'REVEAL';
  static readonly TEAM = 'TEAM';
  static readonly VOTE = 'VOTE';
  static readonly QUEST = 'QUEST';
  static readonly FINISHED = 'FINISHED';
}

export type TPhase = TConstValue<typeof Phases>;
