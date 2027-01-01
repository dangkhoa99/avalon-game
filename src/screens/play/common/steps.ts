import { ConstClass, type TConstValue } from '@/common';

/** Where the screen is within a phase. Never saved: a reload starts at `SAVED`. */
export class Steps extends ConstClass {
  /** What the saved game opens on. */
  static readonly SAVED = 'SAVED';

  static readonly TO_TABLE = 'TO_TABLE';

  static readonly COUNTING = 'COUNTING';

  static readonly TURNING = 'TURNING';

  /** The Lady was handed over: the phone goes back to the table. */
  static readonly LADY_PASSED = 'LADY_PASSED';

  /** The Assassin's choice is being answered. */
  static readonly STRIKE = 'STRIKE';
}

export type TStep = TConstValue<typeof Steps>;
