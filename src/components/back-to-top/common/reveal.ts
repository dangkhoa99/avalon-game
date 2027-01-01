export interface IScrollMemory {
  /** The last position that counted. */
  top: number;
  isShown: boolean;
  /** Set while the tap is scrolling up by itself. */
  isLocked: boolean;
}

export class ScrollReveal {
  static readonly HIDDEN_BELOW = 400;
  static readonly MIN_MOVE = 8;

  static next(opts: { memory: IScrollMemory; top: number }): IScrollMemory {
    const { memory, top } = opts;

    if (top <= this.HIDDEN_BELOW) {
      return { top, isShown: false, isLocked: memory.isLocked && top > 0 };
    }

    if (Math.abs(top - memory.top) < this.MIN_MOVE) {
      return memory;
    }

    const isUp = top < memory.top;

    return { top, isShown: isUp && !memory.isLocked, isLocked: memory.isLocked && isUp };
  }
}
