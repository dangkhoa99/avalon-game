import React from 'react';

import { RoleKeys, SideKeys } from '@/constants';
import { type IPlayer, PlayerKnowledge } from '@/game';
import { useTranslation } from 'react-i18next';
import { SecretTexts } from '../common/constants';

interface IProps {
  players: readonly IPlayer[];
  viewerId: string;
}

/** One look for every role: same box, same lines, no icon and no side color. */
export const Root: React.FC<IProps> = ({ players, viewerId }) => {
  const { t } = useTranslation();
  const own = PlayerKnowledge.resolveOwn({ players, playerId: viewerId });
  const known = PlayerKnowledge.resolve({ players, playerId: viewerId });
  const without = SecretTexts.ABOUT_WITHOUT[own.role];
  const isMissing =
    without !== undefined && !PlayerKnowledge.getRolesInPlay({ players }).includes(without.role);

  return (
    <div className="hand absolute inset-0 m-auto flex max-h-95 flex-col rounded-3xl bg-card px-4 py-1.5 text-secret tall:max-h-120 tall:py-3 short:py-1 big:max-h-115 big:max-w-105 big:py-3">
      <p className="flex items-baseline justify-between gap-2 font-heading text-xl leading-tight font-bold tall:text-2xl big:text-2xl">
        <span>{t(RoleKeys.NAME[own.role])}</span>

        <span className="w-[4.6em] flex-none font-sans text-[length:min(1rem,5.4cqw)] font-normal whitespace-nowrap tall:text-[length:min(1.25rem,6.4cqw)] big:text-[length:min(1.25rem,6.4cqw)]">
          {t(SideKeys.SIDE_NAME[own.side])}
        </span>
      </p>

      <p className="h-[2.3em] flex-none text-sm leading-tight tall:text-base big:text-base">
        {t(isMissing && without ? without.key : SecretTexts.ABOUT[own.role])}
      </p>

      <ul className="mt-1 flex min-h-0 flex-1 flex-col text-[length:min(1rem,5.4cqw)] tall:text-[length:min(1.25rem,6.4cqw)] big:text-[length:min(1.25rem,6.4cqw)]">
        {players
          .filter((player) => {
            return player.id !== viewerId;
          })
          .map((player) => {
            const seen = known.find((other) => {
              return other.playerId === player.id;
            });

            return (
              <li
                key={player.id}
                className="flex min-h-0 shrink grow-0 basis-8 items-center justify-between gap-2 border-t leading-none whitespace-nowrap tall:basis-10.5 big:basis-10.5"
              >
                <span>{player.name}</span>

                <span className="w-[4.6em] flex-none">
                  {t(seen ? SecretTexts.KNOWN[seen.reason] : SecretTexts.UNKNOWN)}
                </span>
              </li>
            );
          })}
      </ul>
    </div>
  );
};
