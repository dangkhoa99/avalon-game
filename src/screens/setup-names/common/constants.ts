import { NameProblems, type TNameProblem } from '@/constants';

export class NameForm {
  /** The counter shows when this close to the limit. */
  static readonly COUNTER_MARGIN = 2;

  static readonly ROW = { duration: 0.24 };

  static readonly LEAVE = { opacity: 0, x: -16, transition: { duration: 0.16 } };

  static readonly SLIDE_IN = 16;

  static readonly NEW_ROW = { duration: 700, easing: 'ease-out' };

  static readonly ERRORS: Record<TNameProblem, string> = {
    [NameProblems.EMPTY]: 'setup.errors.nameEmpty',
    [NameProblems.TOO_LONG]: 'setup.errors.nameTooLong',
    [NameProblems.DUPLICATE]: 'setup.errors.nameTaken',
  };
}
