import React from 'react';

import { TableDrawing } from '@/components/round-table';
import { RoleSides, Sides, type TSide } from '@/constants';
import { type IPlayerReveal } from '@/game';
import { cn } from '@/helpers/class-name';

class Art {
  static readonly TABLE = 38;

  static readonly ORBIT = 48;

  static readonly LAMP = 8;

  static readonly STAGGER = 60;

  static readonly LEFT = 'M-4-38A38 38 0 0 0-4 38L3 14-7-6 4-20z';

  static readonly RIGHT = 'M4-38A38 38 0 0 1 4 38L11 14 1-6 12-20z';
}

/** Good: a whole table, every seat lit. Evil: the table is split and only its own are lit. */
export const WinArt: React.FC<{ reveals: readonly IPlayerReveal[]; winner: TSide }> = ({
  reveals,
  winner,
}) => {
  const isGood = winner === Sides.GOOD;

  return (
    <svg viewBox="-60 -60 120 120" aria-hidden="true" className="size-22 overflow-visible">
      {isGood ? (
        <circle r={Art.TABLE} className="fill-card stroke-border stroke-3" />
      ) : (
        <g className="fill-card stroke-border stroke-3">
          <path d={Art.LEFT} className="-translate-x-1 -rotate-5" />

          <path d={Art.RIGHT} className="translate-x-1 rotate-5" />
        </g>
      )}

      {reveals.map((reveal, seat) => {
        const point = TableDrawing.getPoint({ radius: Art.ORBIT, turns: seat / reveals.length });
        const isLit = isGood || RoleSides.BY_ROLE[reveal.role] === Sides.EVIL;

        return (
          <circle
            key={reveal.playerId}
            cx={point.x}
            cy={point.y}
            r={Art.LAMP}
            className={cn(
              'animate-[fade-in_200ms_ease-out_backwards]',
              isLit ? 'fill-primary' : 'fill-border',
            )}
            style={{ animationDelay: `${seat * Art.STAGGER}ms` }}
          />
        );
      })}
    </svg>
  );
};
