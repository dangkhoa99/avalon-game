import React from 'react';

import { TableDrawing } from '@/components/round-table';

class Sign {
  static readonly SEATS = 7;

  static readonly ORBIT = 128;

  static readonly LEAD_SIZE = 32;

  static readonly SEAT_SIZE = 24;

  static readonly BOTTOM = 0.5;

  static readonly STAR = 'M0-62L13-26 0-8-13-26z';
}

/** The app's sign: a round table of seven, one seat lit, the star of the five quests. */
export const Emblem: React.FC = () => {
  return (
    <svg
      viewBox="-170 -170 340 340"
      aria-hidden="true"
      className="aspect-square min-h-0 flex-[0_1_220px]"
    >
      <circle r="118" className="fill-card stroke-border stroke-6" />

      {Array.from({ length: Sign.SEATS }, (_, seat) => {
        // The first seat is at the bottom.
        const point = TableDrawing.getPoint({
          radius: Sign.ORBIT,
          turns: Sign.BOTTOM - seat / Sign.SEATS,
        });

        return (
          <circle
            key={seat}
            cx={point.x}
            cy={point.y}
            r={seat === 0 ? Sign.LEAD_SIZE : Sign.SEAT_SIZE}
            className={seat === 0 ? 'fill-primary' : 'fill-muted-foreground'}
          />
        );
      })}

      <g className="fill-foreground">
        {Array.from({ length: TableDrawing.STAR_POINTS }, (_, point) => {
          const rotation = (TableDrawing.FULL_TURN / TableDrawing.STAR_POINTS) * point;

          return <path key={point} transform={`rotate(${rotation})`} d={Sign.STAR} />;
        })}
      </g>
    </svg>
  );
};
