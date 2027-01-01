import React from 'react';

import { cn } from '@/helpers/class-name';
import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const FACE =
  'absolute inset-0 grid place-items-center rounded-xl backface-hidden transition-[transform,opacity] duration-500 motion-reduce:duration-150';

/** A result card. Its face is in the page only once it is turned. */
export const Flip: React.FC<{ isFail: boolean | null }> = ({ isFail }) => {
  const { t } = useTranslation();
  const isUp = isFail !== null;

  return (
    <li className="relative aspect-2/3 max-w-17 flex-[0_1_68px] [perspective:600px] tall:max-w-19 tall:basis-19 big:max-w-[calc(76px*var(--k))] big:basis-[calc(76px*var(--k))]">
      <span
        aria-hidden="true"
        className={cn(
          FACE,
          'border-[1.5px] border-input bg-card',
          isUp && '-rotate-y-180 motion-reduce:rotate-y-0 motion-reduce:opacity-0',
        )}
      />

      <span
        className={cn(
          FACE,
          !isUp && 'rotate-y-180 motion-reduce:rotate-y-0 motion-reduce:opacity-0',
          isFail === false && 'bg-foreground text-background',
          isFail === true && 'border-[2.5px] border-dashed border-foreground bg-background',
        )}
      >
        {isFail === false ? <Check aria-hidden="true" className="size-9.5 stroke-[3.5]" /> : null}

        {isFail === true ? <X aria-hidden="true" className="size-9.5 stroke-[3.5]" /> : null}

        {isUp ? (
          <span className="sr-only">{t(isFail ? 'play.cards.fail' : 'play.cards.success')}</span>
        ) : null}
      </span>
    </li>
  );
};
