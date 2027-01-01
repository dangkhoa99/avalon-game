export class TableDrawing {
  static readonly VIEW_BOX = '-170 -170 340 340';
  static readonly TABLE = 150;
  static readonly INNER = 54;
  static readonly OUTER = 132;
  static readonly SEATS = 157;
  static readonly SEAT = 11;
  static readonly STAR_POINTS = 5;
  static readonly FULL_TURN = 360;
  static readonly STAR = 'M0-46L9-19 0-6-9-19z';

  static readonly RADIANS_PER_TURN = Math.PI + Math.PI;

  /** `turns` is the share of a full circle, clockwise from the top. */
  static getPoint(opts: { radius: number; turns: number }): { x: number; y: number } {
    const angle = opts.turns * this.RADIANS_PER_TURN;

    return { x: Math.sin(angle) * opts.radius, y: -Math.cos(angle) * opts.radius };
  }
}
