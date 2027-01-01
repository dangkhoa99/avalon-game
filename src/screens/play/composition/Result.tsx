import React, { useEffect, useState } from 'react';

import { ActionButton, FreshButton } from '@/components/action-button';
import { AppHeader } from '@/components/app-header';
import { QuestCardFace } from '@/components/quest-card';
import { QuestTrack } from '@/components/quest-track';
import { ScreenFrame } from '@/components/screen-frame';
import { ActionTypes, type Phases, PlayerCountRules } from '@/constants';
import { QuestRules, Shuffle, type TStateIn } from '@/game';
import { useGameStore } from '@/stores';
import { useTranslation } from 'react-i18next';
import { TableView } from '../common/table';

/** Milliseconds: the first card, each one after it, the wait before the last, then the verdict. */
class FlipTiming {
  static readonly FIRST = 500;

  static readonly STEP = 800;

  static readonly SUSPENSE = 500;

  static readonly VERDICT = 700;
}

interface IProps {
  game: TStateIn<typeof Phases.QUEST_RESULT>;
  onContinue: () => void;
}

/** Built from the number of Fail cards only, shuffled: no card is tied to a player. */
export const Result: React.FC<IProps> = ({ game, onContinue }) => {
  const { t } = useTranslation();
  const questIndex = QuestRules.getQuestIndex({ state: game });
  const fails = QuestRules.getFailCount({ state: game, questIndex }) ?? 0;
  const count = QuestRules.getTeam({ state: game }).length;
  const [cards] = useState(() => {
    const items = Array.from({ length: count }, (_, index) => {
      return index < fails;
    });

    return Shuffle.run({ items, rng: Math.random });
  });
  const [turned, setTurned] = useState(0);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const last = cards.length - 1;
    const timers = cards.map((_, index) => {
      const at = FlipTiming.FIRST + index * FlipTiming.STEP;

      return setTimeout(
        () => {
          setTurned(index + 1);
        },
        index === last ? at + FlipTiming.SUSPENSE : at,
      );
    });
    const end =
      FlipTiming.FIRST + last * FlipTiming.STEP + FlipTiming.SUSPENSE + FlipTiming.VERDICT;

    timers.push(
      setTimeout(() => {
        setIsDone(true);
      }, end),
    );

    return () => {
      for (const timer of timers) {
        clearTimeout(timer);
      }
    };
  }, [cards]);

  const track = TableView.getTrack({ state: game });
  const needed = PlayerCountRules.BY_PLAYER_COUNT[game.players.length]?.failsNeeded[questIndex];
  const isFailed = QuestRules.isFailed({ state: game, questIndex });

  const handleContinue = () => {
    useGameStore.getState().dispatch({ action: { type: ActionTypes.CONTINUE } });
    onContinue();
  };

  return (
    <ScreenFrame
      top={
        <>
          <AppHeader title={t('play.result.title', { n: questIndex + 1 })} />

          <QuestTrack
            {...track}
            // The track learns the outcome only after the last card.
            results={isDone ? track.results : track.results.slice(0, -1).concat(null)}
            isRunning={!isDone}
          />
        </>
      }
      actions={
        isDone ? (
          <FreshButton onPress={handleContinue}>{t('common.continue')}</FreshButton>
        ) : (
          <ActionButton disabled>{t('common.continue')}</ActionButton>
        )
      }
    >
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <p className="grid min-h-[2.4em] place-items-end text-balance text-muted-foreground">
          {needed && needed > 1 ? t('play.result.twoNeeded') : null}
        </p>

        <ul className="flex w-full justify-center gap-2 big:gap-[calc(8px*var(--k))]">
          {cards.map((isFail, index) => {
            return <QuestCardFace key={index} isFail={index < turned ? isFail : null} />;
          })}
        </ul>

        <output className="block min-h-16.5 text-muted-foreground">
          {isDone ? (
            <>
              <strong className="block font-heading text-3xl leading-tight font-extrabold text-foreground">
                {t(isFailed ? 'play.result.fail' : 'play.result.success')}
              </strong>

              <span>{t('play.result.failCount', { fails, count })}</span>
            </>
          ) : (
            t('play.result.turning')
          )}
        </output>
      </div>
    </ScreenFrame>
  );
};
