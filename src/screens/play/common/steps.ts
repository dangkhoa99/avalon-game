import { ConstClass, type TConstValue } from '@/common';

/** Where the screen is within a phase. Never saved: a reload starts at `SAVED`. */
export class Steps extends ConstClass {
  /** What the saved game opens on. */
  static readonly SAVED = 'SAVED';

  static readonly TO_TABLE = 'TO_TABLE';

  static readonly COUNTING = 'COUNTING';

  static readonly TURNING = 'TURNING';
}

export type TStep = TConstValue<typeof Steps>;
