import React, { useState } from 'react';

import { TableDrawing } from '@/components/round-table';
import { QuestCards, type TQuestCard } from '@/constants';
import { Shuffle } from '@/game';
import { useTranslation } from 'react-i18next';
import { useCardHold } from '../common/hooks';
import { HoldProgress } from './HoldProgress';

const LABELS: Record<TQuestCard, string> = {
  [QuestCards.SUCCESS]: 'play.cards.success',
  [QuestCards.FAIL]: 'play.cards.fail',
};

interface IProps {
  /** False when the player may not play it: the hold is refused in words only. */
  canPlay: (card: TQuestCard) => boolean;
  onPlay: (card: TQuestCard) => void;
}

/** Two cards that look the same, on a random side each; half a second of holding plays one. */
export const Choice: React.FC<IProps> = ({ canPlay, onPlay }) => {
  const { t } = useTranslation();
  const [cards] = useState(() => {
    return Shuffle.run({ items: QuestCards.values(), rng: Math.random });
  });
  const [message, setMessage] = useState('play.quest.holdHint');
  const { isHolding, getHandlers } = useCardHold({
    onStart: () => {
      setMessage('play.quest.holdHint');
    },
    onEarly: () => {
      setMessage('play.quest.holdEarly');
    },
    onPlay: (card) => {
      if (canPlay(card)) {
        onPlay(card);

        return;
      }

      setMessage('play.quest.refused');
    },
  });

  // On a wide big screen both parts are placed in the frame's grid: the words left, the cards right.
  return (
    <div className="hand flex min-h-0 flex-1 flex-col big:w-full big:max-w-105 big:self-center spread:contents">
      <div className="grid flex-1 grid-cols-2 content-center gap-3 spread:col-start-2 spread:row-span-2 spread:row-start-1 spread:w-full spread:max-w-105 spread:self-center spread:justify-self-center">
        {cards.map((card) => {
          return (
            <button
              key={card}
              type="button"
              aria-label={t(LABELS[card])}
              {...getHandlers(card)}
              className="relative h-[min(220px,80cqh)] min-h-30 touch-none rounded-[20px] border-[1.5px] border-input bg-card text-[length:min(1.125rem,5.4cqw)] font-bold text-secret select-none [-webkit-touch-callout:none]"
            >
              <svg
                viewBox="-50 -50 100 100"
                aria-hidden="true"
                className="absolute inset-3 m-auto size-[calc(100%-24px)] max-w-32 fill-border opacity-35"
              >
                {Array.from({ length: TableDrawing.STAR_POINTS }, (_, point) => {
                  const angle = (TableDrawing.FULL_TURN / TableDrawing.STAR_POINTS) * point;

                  return (
                    <path key={point} transform={`rotate(${angle})`} d="M0-44L9-18 0-6-9-18z" />
                  );
                })}
              </svg>

              <span className="absolute inset-x-0 bottom-3">{t(LABELS[card])}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col spread:col-start-1 spread:row-start-2 spread:mt-9 spread:gap-2 spread:self-start">
        <HoldProgress isRunning={isHolding} />

        <output className="flex min-h-[3.7em] items-center justify-center text-center leading-tight">
          {t(message)}
        </output>
      </div>
    </div>
  );
};
