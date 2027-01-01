import React from 'react';

import { cn } from '@/helpers/class-name';
import { SeatPlaces } from '../common/geometry';

const WOOD =
  'absolute inset-x-[16%] inset-y-5.5 rounded-full border-3 bg-card big:inset-y-[calc(24px*var(--k))] big:border-4';

interface IProps {
  count: number;
  /** Shown in the middle of the table and read out when it changes. */
  center?: React.ReactNode;
  /** One rejection left: cracked. The fifth: broken in two. */
  damage?: 'cracked' | 'broken';
  isApproved?: boolean;
  renderSeat: (index: number) => React.ReactNode;
}

export const Root: React.FC<IProps> = ({ count, center, damage, isApproved, renderSeat }) => {
  const rows = SeatPlaces.getRowCount({ count });
  const edge = cn(damage === 'cracked' && 'border-foreground', isApproved && 'border-primary');

  return (
    <div className="@container relative min-h-0 flex-1">
      {/* Beside the buttons the table starts at the screen edge: leave room for the top badges. */}
      <div className="absolute inset-0 m-auto max-h-[min(112cqw,440px)] [container:ring/size] wide:top-2 big:top-[calc(10px*var(--k))] big:h-[calc(100%-10px*var(--k))] big:max-h-[min(100cqw,100cqh)] big:w-[min(100%,115cqh)]">
        {damage === 'broken' ? (
          <>
            <div
              className={cn(
                WOOD,
                '-translate-x-2.25 -rotate-3 [clip-path:polygon(0_0,54%_0,46%_30%,55%_52%,45%_74%,52%_100%,0_100%)]',
              )}
            />

            <div
              className={cn(
                WOOD,
                'translate-x-2.25 rotate-3 [clip-path:polygon(54%_0,100%_0,100%_100%,52%_100%,45%_74%,55%_52%,46%_30%)]',
              )}
            />
          </>
        ) : (
          <div className={cn(WOOD, edge)}>
            {damage === 'cracked' ? (
              <span className="absolute inset-0 bg-foreground [clip-path:polygon(51%_0,54%_0,47%_12%,55%_22%,50%_31%,53%_22%,45%_12%)]" />
            ) : null}
          </div>
        )}

        <output className="absolute inset-x-[34%] inset-y-0 grid place-content-center text-center text-sm leading-tight">
          {center}
        </output>

        <ul
          style={{ '--rows': rows }}
          className={cn(
            '[--seat:clamp(44px,calc(100cqh/var(--rows)-12px),60px)]',
            'big:[--seat:clamp(48px,calc(100cqh/var(--rows)-14px*var(--k)),calc(72px*var(--k)))]',
          )}
        >
          {Array.from({ length: count }, (_, index) => {
            const place = SeatPlaces.getPlace({ index, count });

            return (
              <li
                key={index}
                className="absolute h-(--seat)"
                style={{
                  width: `${SeatPlaces.WIDTH}%`,
                  left: `${place.left}%`,
                  top: `calc((100% - var(--seat)) * ${place.top})`,
                }}
              >
                {renderSeat(index)}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
