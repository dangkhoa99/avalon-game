import { NameLimits, NameProblems, type TNameProblem } from '@/constants';

export class NameRules {
  private static readonly SEGMENTER = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

  /** The form a name is stored and shown in: NFC, single spaces, none at the ends. */
  static clean(opts: { name: string }): string {
    return opts.name.normalize('NFC').trim().replace(/\s+/g, ' ');
  }

  /** What a person sees: graphemes of the clean form. */
  static getLength(opts: { name: string }): number {
    const segments = [...this.SEGMENTER.segment(this.clean(opts))];

    return segments.length;
  }

  /** One list of problems per name, in the order given. */
  static getProblems(opts: { names: readonly string[] }): TNameProblem[][] {
    // Case and accent encoding are ignored, the accents themselves are not.
    const keys = opts.names.map((name) => {
      return this.clean({ name }).toLowerCase();
    });
    const counts = new Map<string, number>();

    for (const key of keys) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    return keys.map((key) => {
      if (key === '') {
        return [NameProblems.EMPTY];
      }

      const problems: TNameProblem[] = [];

      if (this.getLength({ name: key }) > NameLimits.MAX_LENGTH) {
        problems.push(NameProblems.TOO_LONG);
      }

      if ((counts.get(key) ?? 0) > 1) {
        problems.push(NameProblems.DUPLICATE);
      }

      return problems;
    });
  }
}
