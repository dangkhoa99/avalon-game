import { NameLimits, NameProblems, type TNameProblem } from '@/constants';
import { NameRules } from '@/game';

/** How the screens read the engine's name rules. */
export class NameCheck {
  private static readonly SEGMENTER = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

  static isReady(opts: { names: readonly string[] }): boolean {
    return NameRules.getProblems(opts).every((problems) => {
      return problems.length === 0;
    });
  }

  /**
   * The problem to show under one name. Only the names up to this one are checked, so a
   * duplicate is reported on the later player. An untouched empty name says nothing yet.
   */
  static getProblem(opts: {
    seats: readonly { name: string; isTouched: boolean }[];
    index: number;
  }): TNameProblem | null {
    const { seats, index } = opts;
    const names = seats.slice(0, index + 1).map((seat) => {
      return seat.name;
    });
    const [problem] = NameRules.getProblems({ names })[index];

    if (!problem || (problem === NameProblems.EMPTY && !seats[index].isTouched)) {
      return null;
    }

    return problem;
  }

  /** A name for labels: the seat number when empty, cut when too long. */
  static getSpoken(opts: { name: string; index: number }): string {
    const name = NameRules.clean(opts);

    if (name === '') {
      return String(opts.index + 1);
    }

    if (NameRules.getLength({ name }) <= NameLimits.MAX_LENGTH) {
      return name;
    }

    const graphemes = [...this.SEGMENTER.segment(name)].slice(0, NameLimits.MAX_LENGTH);

    return `${graphemes
      .map((part) => {
        return part.segment;
      })
      .join('')}…`;
  }
}
