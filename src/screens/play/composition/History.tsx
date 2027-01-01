import React, { useRef } from 'react';

import { AppHeader } from '@/components/app-header';
import { BackToTop } from '@/components/back-to-top';
import { ScreenFrame } from '@/components/screen-frame';
import { type TGameState } from '@/game';
import { cn } from '@/helpers/class-name';
import { useMoreBelow } from '@/hooks';
import { useTranslation } from 'react-i18next';
import { Quest } from './HistoryQuest';

/** Public facts only: teams, votes, results and who the Lady looked at. */
export const History: React.FC<{ game: TGameState; onBack: () => void }> = ({ game, onBack }) => {
  const { t } = useTranslation();
  const scroller = useRef<HTMLElement>(null);
  const hasMore = useMoreBelow({ target: scroller });
  const isEmpty = game.quests.every((quest) => {
    return quest.proposals.length === 0;
  });
  const newestFirst = [...game.quests.keys()].toReversed();

  return (
    <ScreenFrame top={<AppHeader title={t('play.history.title')} onBack={onBack} />}>
      {isEmpty ? (
        <p className="m-auto text-center text-balance text-muted-foreground">
          {t('play.history.empty')}
        </p>
      ) : (
        <section
          ref={scroller}
          // Focusable, so the keyboard can scroll it.
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          aria-label={t('play.history.title')}
          className={cn(
            'flex min-h-0 flex-1 scroller flex-col gap-4.5 pb-18 -outline-offset-3 big:w-full big:max-w-180 big:self-center',
            hasMore && 'fade-more',
          )}
        >
          {newestFirst.map((questIndex) => {
            return <Quest key={questIndex} game={game} questIndex={questIndex} />;
          })}
        </section>
      )}

      {isEmpty ? null : <BackToTop target={scroller} />}
    </ScreenFrame>
  );
};
