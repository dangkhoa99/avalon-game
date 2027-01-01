import React, { useEffect, useState } from 'react';

import { cn } from '@/helpers/class-name';
import { TableDrawing } from '../common/constants';

interface IProps {
  seatCount: number;
  /** How many are done: their seats are filled and the table has turned that far. */
  turn: number;
  /** Where to turn from when the table has just appeared. */
  from?: number;
  className?: string;
}

const HALF = 0.5;

export const Root: React.FC<IProps> = ({ seatCount, turn, from, className }) => {
  const [shown, setShown] = useState(from ?? turn);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setShown(turn);
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [turn]);

  const seats = Array.from({ length: seatCount }, (_, index) => {
    return index;
  });
  const angle = (-TableDrawing.FULL_TURN * shown) / seatCount;

  return (
    <svg viewBox={TableDrawing.VIEW_BOX} aria-hidden="true" className={className}>
      <g
        className="transition-transform duration-500 ease-out-soft motion-reduce:transition-none"
        style={{ transform: `rotate(${angle}deg)` }}
      >
        <circle r={TableDrawing.TABLE} className="fill-card stroke-border stroke-3" />

        <g className="fill-none stroke-border stroke-2">
          {seats.map((seat) => {
            // The spokes run between the seats. The current player sits at the bottom.
            const turns = seat / seatCount + HALF + HALF / seatCount;
            const start = TableDrawing.getPoint({ radius: TableDrawing.INNER, turns });
            const to = TableDrawing.getPoint({ radius: TableDrawing.OUTER, turns });

            return <path key={seat} d={`M${start.x} ${start.y}L${to.x} ${to.y}`} />;
          })}

          <circle r={TableDrawing.INNER} />

          <circle r={TableDrawing.OUTER} />
        </g>

        <g className="fill-border">
          {Array.from({ length: TableDrawing.STAR_POINTS }, (_, point) => {
            const rotation = (TableDrawing.FULL_TURN / TableDrawing.STAR_POINTS) * point;

            return <path key={point} transform={`rotate(${rotation})`} d={TableDrawing.STAR} />;
          })}
        </g>

        {seats.map((seat) => {
          const turns = seat / seatCount + HALF;
          const point = TableDrawing.getPoint({ radius: TableDrawing.SEATS, turns });

          return (
            <circle
              key={seat}
              cx={point.x}
              cy={point.y}
              r={TableDrawing.SEAT}
              className={cn(
                'stroke-input stroke-2 transition-[fill] duration-200',
                seat < shown ? 'fill-muted-foreground' : 'fill-secondary',
              )}
            />
          );
        })}
      </g>
    </svg>
  );
};
