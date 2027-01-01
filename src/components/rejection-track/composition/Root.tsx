import React from 'react';

import { QuestLimits } from '@/constants';
import { cn } from '@/helpers/class-name';
import { TriangleAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const Root: React.FC<{ count: number }> = ({ count }) => {
  const { t } = useTranslation();
  const isLastChance = count === QuestLimits.MAX_REJECTIONS - 1;

  return (
    <p
      className={cn(
        'flex min-h-5 items-center justify-center gap-2 text-sm leading-tight text-muted-foreground lining-nums tabular-nums tall:text-base',
        !isLastChance && 'big:text-base',
        isLastChance &&
          'min-h-8 rounded-2xl bg-foreground px-2.5 text-[length:min(var(--text-base),5.6cqi)] font-extrabold whitespace-nowrap text-background',
        // On a big screen the warning wraps in its column rather than lose a word or a dot.
        isLastChance && 'big:flex-wrap big:text-center big:whitespace-normal',
      )}
    >
      {isLastChance ? (
        <>
          <TriangleAlert aria-hidden="true" className="size-5 flex-none" />

          {t('play.rejected.last')}
        </>
      ) : (
        t('play.rejected.count', { count })
      )}

      <span aria-hidden="true" className="flex gap-1.25">
        {Array.from({ length: QuestLimits.MAX_REJECTIONS }, (_, index) => {
          return (
            <i
              key={index}
              className={cn(
                'size-2.75 rounded-full border-2 border-current',
                isLastChance ? 'big:size-2.25' : 'big:size-[calc(13px*var(--k))]',
                index < count && 'bg-current',
              )}
            />
          );
        })}
      </span>
    </p>
  );
};
