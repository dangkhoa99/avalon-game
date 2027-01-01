import React from 'react';

import { PlayerCountRules, SideKeys, Sides } from '@/constants';
import { cn } from '@/helpers/class-name';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const TWICE =
  'inline-flex items-center rounded-lg bg-foreground px-0.75 text-xs leading-4 font-bold big:rounded-[1em] big:text-[length:max(12px*var(--k),15px)] big:leading-[1.3] big:[&>svg]:size-[0.75em]';

const TwiceMark: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <b aria-hidden="true" className={cn(TWICE, 'text-background', className)}>
      2
      <X className="size-2.25 stroke-[5]" />
    </b>
  );
};

const CELL = 'border-t py-2 text-[length:min(var(--text-base),5.6cqw)]';

const HEAD = 'py-2 text-[length:min(var(--text-sm),4.2cqw)] font-bold text-muted-foreground';

export const TeamTable: React.FC = () => {
  const { t } = useTranslation();

  const rows = Object.entries(PlayerCountRules.BY_PLAYER_COUNT).flatMap(([count, rule]) => {
    return rule ? [{ count, rule }] : [];
  });
  const quests = rows[0].rule.teamSizes.map((_, quest) => {
    const isEverTwice = rows.some((row) => {
      return row.rule.failsNeeded[quest] > 1;
    });

    return { number: quest + 1, isEverTwice };
  });

  return (
    <>
      <table className="w-full table-fixed border-collapse text-center lining-nums tabular-nums">
        <thead>
          <tr>
            <th scope="col" className={HEAD}>
              {t('rules.table.players')}
            </th>

            <th scope="col" className={cn(HEAD, 'text-side-good')}>
              {t(SideKeys.SHORT_NAME[Sides.GOOD])}
            </th>

            <th scope="col" className={cn(HEAD, 'text-side-evil')}>
              {t(SideKeys.SHORT_NAME[Sides.EVIL])}
            </th>

            {quests.map((quest) => {
              return (
                <th key={quest.number} scope="col" className={HEAD}>
                  {t('play.track.quest', { n: quest.number })}
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {rows.map(({ count, rule }) => {
            return (
              <tr key={count}>
                <th scope="row" className={cn(CELL, 'font-extrabold')}>
                  {count}
                </th>

                <td className={CELL}>{rule.good}</td>

                <td className={CELL}>{rule.evil}</td>

                {quests.map((quest, index) => {
                  const isTwice = rule.failsNeeded[index] > 1;

                  return (
                    <td key={quest.number} className={CELL}>
                      <span className="inline-flex items-center gap-0.5">
                        {rule.teamSizes[index]}

                        {quest.isEverTwice ? (
                          <TwiceMark className={isTwice ? undefined : 'invisible'} />
                        ) : null}

                        {isTwice ? (
                          <span className="sr-only">, {t('play.track.twoFails')}</span>
                        ) : null}
                      </span>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>

      <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
        <TwiceMark />

        {t('rules.table.twoFails')}
      </p>
    </>
  );
};
