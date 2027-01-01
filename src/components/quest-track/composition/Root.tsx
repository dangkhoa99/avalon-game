import React from 'react';

import { PlayerCountRules } from '@/constants';
import { cn } from '@/helpers/class-name';
import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { QuestTrackClasses } from '../common/classes';

interface IProps {
  playerCount: number;
  /** One entry per quest started: failed, succeeded, or `null` while it runs. */
  results: readonly (boolean | null)[];
  /** False once no quest is being played. */
  isRunning: boolean;
}

export const Root: React.FC<IProps> = ({ playerCount, results, isRunning }) => {
  const { t } = useTranslation();
  const rule = PlayerCountRules.BY_PLAYER_COUNT[playerCount];

  return (
    <ol aria-label={t('play.track.label')} className="grid grid-cols-5">
      {rule?.teamSizes.map((count, index) => {
        const number = index + 1;
        const isFailed = results[index] ?? null;
        const isNow = isRunning && isFailed === null && index === results.length - 1;
        const isTwice = rule.failsNeeded[index] > 1;
        let state = 'play.track.next';

        if (isNow) {
          state = 'play.track.now';
        }

        if (isFailed !== null) {
          state = isFailed ? 'play.track.fail' : 'play.track.success';
        }

        return (
          <li key={number} className={QuestTrackClasses.item({ isNow })}>
            <span aria-hidden="true" className={QuestTrackClasses.mark({ isFailed })}>
              {isNow ? (
                <i className="absolute -inset-1 rounded-full border-4 border-primary" />
              ) : null}

              {isFailed === null ? count : null}

              {isFailed === false ? <Check className="size-5 stroke-[3.5]" /> : null}

              {isFailed === true ? <X className="size-5 stroke-[3.5]" /> : null}

              {isTwice && isFailed === null ? (
                <b className={QuestTrackClasses.twice()}>
                  2
                  <X className="size-2.25 stroke-[5]" />
                </b>
              ) : null}
            </span>

            <span aria-hidden="true">{t('play.track.quest', { n: number })}</span>

            <span className={cn('sr-only')}>
              {t(state, { count })}
              {isTwice ? `, ${t('play.track.twoFails')}` : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
};
