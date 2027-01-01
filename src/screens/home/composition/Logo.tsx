import React, { useEffect, useState } from 'react';

import { cn } from '@/helpers/class-name';
import { LogoArt } from '../common/logo';

/** The logo builds itself the first time it is drawn after the page loads, never again. */
const opening = { isDone: false };

const STONE = 'origin-center [transform-box:fill-box] fill-foreground';

export const Logo: React.FC = () => {
  const [isOpening] = useState(() => {
    return !opening.isDone;
  });

  useEffect(() => {
    opening.isDone = true;
  }, []);

  return (
    <svg
      viewBox={LogoArt.VIEW_BOX}
      aria-hidden="true"
      className="mb-3.5 aspect-square min-h-0 flex-[0_1_180px] big:basis-[calc(180px*var(--k))] spread:h-[min(180px*var(--k),50cqh-136px)] spread:flex-none"
    >
      {LogoArt.STONES.map((stone) => {
        return (
          <path
            key={stone.path}
            d={stone.path}
            className={cn(
              STONE,
              isOpening &&
                'animate-[stone_260ms_var(--ease-out-soft)_backwards] motion-reduce:animate-[fade-in_150ms_ease-out_backwards]',
            )}
            style={{ animationDelay: `calc(${stone.step} * 120ms)` }}
          />
        );
      })}

      <path d={LogoArt.TABLE} className="fill-foreground" />

      {LogoArt.SEATS.map((seat) => {
        return (
          <path
            key={seat.path}
            d={seat.path}
            className={cn(
              'origin-center [transform-box:fill-box]',
              seat.isLit ? 'fill-primary' : 'fill-muted-foreground',
              isOpening &&
                'animate-[logo-seat_220ms_var(--ease-out-soft)_backwards] motion-reduce:animate-[fade-in_150ms_ease-out_backwards]',
            )}
            style={{ animationDelay: `calc(560ms + ${seat.step} * 55ms)` }}
          />
        );
      })}
    </svg>
  );
};
