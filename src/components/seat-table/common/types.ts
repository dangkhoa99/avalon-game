import { ConstClass, type TConstValue } from '@/common';

/** The seats while the Assassin's choice is answered. */
export class SeatMarks extends ConstClass {
  static readonly OTHER = 'OTHER';

  static readonly NAMED = 'NAMED';

  static readonly HIT = 'HIT';

  static readonly MISS = 'MISS';
}

export type TSeatMark = TConstValue<typeof SeatMarks>;
