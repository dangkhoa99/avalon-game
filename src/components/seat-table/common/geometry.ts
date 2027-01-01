export class SeatPlaces {
  /** Half a seat column, then the bulge of the oval, both as shares of the table width. */
  static readonly SIDE = 16.7;

  static readonly BULGE = 17.5;

  static readonly CENTER = 50;

  static readonly WIDTH = 31.5;

  static readonly PER_ROW = 2;

  static readonly HALF = 0.5;

  static getRowCount(opts: { count: number }): number {
    return Math.ceil(opts.count / this.PER_ROW);
  }

  /** Seats go clockwise from the top right: down the right side, then up the left one. */
  static getPlace(opts: { index: number; count: number }): {
    /** Left edge, percent of the table width. */
    left: number;
    /** Share of the free height above the seat. */
    top: number;
  } {
    const { index, count } = opts;
    const rows = this.getRowCount({ count });
    const isRight = index < rows;
    const row = isRight ? index : count - 1 - index;
    const top = row / (rows - 1);
    const u = top + top - 1;
    const isAlone = count % this.PER_ROW === 1 && row === rows - 1;
    const reach = isAlone ? 0 : this.SIDE + this.BULGE * Math.sqrt(1 - u * u);
    const center = this.CENTER + (isRight ? reach : -reach);

    return { left: center - this.WIDTH * this.HALF, top };
  }

  /** The longest line of a name broken once at its best space. */
  static getLineLength(opts: { name: string }): number {
    const words = opts.name.split(' ');
    const lengths = words.map((_, index) => {
      const first = words.slice(0, index + 1).join(' ').length;
      const rest = words.slice(index + 1).join(' ').length;

      return Math.max(first, rest);
    });

    return Math.min(...lengths);
  }
}
