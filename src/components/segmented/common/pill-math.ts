export interface ISpan {
  x: number;
  width: number;
}

export class PillMath {
  private static readonly HALF = 0.5;

  static clamp(opts: { spans: readonly ISpan[]; x: number }): number {
    const first = opts.spans[0];
    const last = opts.spans[opts.spans.length - 1];

    return Math.min(Math.max(opts.x, first.x), last.x);
  }

  static getMiddle(span: ISpan): number {
    return span.x + span.width * this.HALF;
  }

  /** The width goes from one item's to the next one's as the pill moves between them. */
  static getWidth(opts: { spans: readonly ISpan[]; x: number }): number {
    const { spans, x } = opts;
    const index = Math.max(
      0,
      spans.findLastIndex((span) => {
        return span.x <= x;
      }),
    );
    const from = spans[index];

    if (index >= spans.length - 1) {
      return from.width;
    }

    const to = spans[index + 1];
    const progress = (x - from.x) / (to.x - from.x);

    return from.width + (to.width - from.width) * progress;
  }

  /** The item whose middle is closest to the middle of the pill. */
  static getNearest(opts: { spans: readonly ISpan[]; center: number }): number {
    const distances = opts.spans.map((span) => {
      return Math.abs(this.getMiddle(span) - opts.center);
    });

    return distances.indexOf(Math.min(...distances));
  }
}
