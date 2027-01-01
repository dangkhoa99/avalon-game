import React from 'react';

import { SideSeal } from '@/components/side-seal';
import {
  type Phases,
  PlayerCountRules,
  QuestCards,
  RoleKeys,
  RoleSides,
  SideKeys,
  type TSide,
} from '@/constants';
import { type IPlayerReveal, type TStateIn } from '@/game';
import { cn } from '@/helpers/class-name';
import { Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { TableView } from '../common/table';

const CELL =
  'relative grid size-5.5 place-items-center rounded-md text-sm font-bold lining-nums big:size-[calc(22px*var(--k))] big:text-[length:var(--floor)]';

interface IProps {
  game: TStateIn<typeof Phases.FINISHED>;
  reveals: readonly IPlayerReveal[];
  side: TSide;
}

/** One side: a head row with the quest numbers, then each player's role and cards. */
export const SideList: React.FC<IProps> = ({ game, reveals, side }) => {
  const { t } = useTranslation();
  const rule = PlayerCountRules.BY_PLAYER_COUNT[game.players.length];
  const quests = [...(rule?.teamSizes ?? []).keys()];
  const targetId = 'targetId' in game ? game.targetId : '';

  return (
    <>
      <li className="flex min-h-9 items-center gap-2">
        <h2 className="flex flex-1 items-center gap-2 font-heading text-xl font-bold">
          <SideSeal side={side} />

          {t(SideKeys.SIDE_NAME[side])}
        </h2>

        <span aria-hidden="true" className="flex gap-0.75 text-muted-foreground">
          {quests.map((quest) => {
            return (
              <i key={quest} className={cn(CELL, 'not-italic')}>
                {quest + 1}
              </i>
            );
          })}
        </span>
      </li>

      {reveals
        .filter((reveal) => {
          return RoleSides.BY_ROLE[reveal.role] === side;
        })
        .map((reveal) => {
          return (
            <li key={reveal.playerId} className="flex min-h-12 items-center gap-2 border-t py-0.75">
              <span className="min-w-0 flex-1 leading-tight wrap-anywhere">
                <b className="block">
                  {TableView.getName({ state: game, playerId: reveal.playerId })}
                </b>

                <small className="block text-sm text-muted-foreground">
                  {t(RoleKeys.NAME[reveal.role])}
                  {reveal.playerId === targetId ? `, ${t('play.end.named')}` : null}
                </small>
              </span>

              <span className="flex flex-none gap-0.75">
                {quests.map((quest) => {
                  const card = reveal.cards[quest] ?? null;
                  let word = t('play.end.noCard');

                  if (card !== null) {
                    word = t(card === QuestCards.FAIL ? 'play.cards.fail' : 'play.cards.success');
                  }

                  return (
                    <i
                      key={quest}
                      className={cn(
                        CELL,
                        card === QuestCards.SUCCESS && 'bg-foreground text-background',
                        card === QuestCards.FAIL &&
                          'border-[1.5px] border-dashed border-foreground',
                      )}
                    >
                      {card === null ? (
                        <span aria-hidden="true" className="size-1 rounded-full bg-border" />
                      ) : null}

                      {card === QuestCards.SUCCESS ? (
                        <Check
                          aria-hidden="true"
                          className="size-3.5 stroke-4 big:size-[calc(14px*var(--k))]"
                        />
                      ) : null}

                      {card === QuestCards.FAIL ? (
                        <X
                          aria-hidden="true"
                          className="size-3.5 stroke-4 big:size-[calc(14px*var(--k))]"
                        />
                      ) : null}

                      <span className="sr-only">
                        {t('play.end.cards', { n: quest + 1, card: word })}
                      </span>
                    </i>
                  );
                })}
              </span>
            </li>
          );
        })}
    </>
  );
};
