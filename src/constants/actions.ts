import { ConstClass, type TConstValue } from '@/common';

export class ActionTypes extends ConstClass {
  static readonly CONFIRM_REVEAL = 'CONFIRM_REVEAL';
  static readonly PROPOSE_TEAM = 'PROPOSE_TEAM';
  static readonly SUBMIT_VOTES = 'SUBMIT_VOTES';
  static readonly PLAY_CARD = 'PLAY_CARD';
  static readonly CONTINUE = 'CONTINUE';
  static readonly USE_LADY = 'USE_LADY';
  static readonly ASSASSINATE = 'ASSASSINATE';
}

export type TActionType = TConstValue<typeof ActionTypes>;
