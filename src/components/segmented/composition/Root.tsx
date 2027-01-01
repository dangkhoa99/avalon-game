import React from 'react';

import { cn } from '@/helpers/class-name';
import { motion } from 'motion/react';
import { usePill } from '../common/hooks';

interface IProps {
  label: string;
  items: readonly { label: string; name?: string }[];
  /** Index of the chosen item, -1 for none. */
  value: number;
  onChange: (index: number) => void;
  className?: string;
}

const ITEM =
  'grid min-h-11 min-w-11 flex-auto place-items-center rounded-full px-3.5 text-base leading-tight font-bold whitespace-nowrap';

export const Root: React.FC<IProps> = ({ label, items, value, onChange, className }) => {
  const { box, pill, over, handlers } = usePill({ value, onChange });

  return (
    <fieldset
      ref={box}
      aria-label={label}
      className={cn(
        'relative isolate m-0 flex min-w-0 touch-pan-y rounded-full border-[1.5px] border-input p-0 select-none',
        className,
      )}
      {...handlers}
    >
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute left-0 -z-10 rounded-full bg-foreground"
        style={pill}
      />

      {items.map((item, index) => {
        return (
          <button
            key={item.label}
            type="button"
            translate={item.name ? 'no' : undefined}
            aria-label={item.name}
            aria-pressed={index === value}
            onClick={() => {
              if (index !== value) {
                onChange(index);
              }
            }}
            className={cn(ITEM, 'touch-pan-y text-muted-foreground')}
          >
            {item.label}
          </button>
        );
      })}

      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex text-background"
        style={over}
      >
        {items.map((item) => {
          return (
            <span key={item.label} className={ITEM}>
              {item.label}
            </span>
          );
        })}
      </motion.span>
    </fieldset>
  );
};
