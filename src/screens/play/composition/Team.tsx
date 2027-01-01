import React, { useState } from 'react';

import { FreshButton } from '@/components/action-button';
import { Seat, SeatTable } from '@/components/seat-table';
import { type Phases, QuestLimits } from '@/constants';
import { QuestRules, type TStateIn } from '@/game';
import { useTranslation } from 'react-i18next';
import { TableView } from '../common/table';
import { Board, type IMenu } from './Board';

interface IProps {
  game: TStateIn<typeof Phases.TEAM>;
  picked: readonly string[];
  onPick: (picked: string[]) => void;
  onVote: () => void;
  onReview: () => void;
  menu: IMenu;
}

export const Team: React.FC<IProps> = ({ game, picked, onPick, onVote, onReview, menu }) => {
  const { t } = useTranslation();
  const [isFull, setIsFull] = useState(false);
  const size = QuestRules.getTeamSize({ state: game });
  const missing = size - picked.length;
  const isLastChance =
    QuestRules.getRejectedCount({ state: game }) === QuestLimits.MAX_REJECTIONS - 1;

  const toggle = (playerId: string) => {
    const isPicked = picked.includes(playerId);
    const isRefused = !isPicked && missing === 0;
    setIsFull(isRefused);

    if (isRefused) {
      return;
    }

    onPick(
      isPicked
        ? picked.filter((id) => {
            return id !== playerId;
          })
        : [...picked, playerId],
    );
  };

  return (
    <Board
      game={game}
      title={t('play.team.title', { count: size })}
      lead={{ label: t('play.team.leader'), name: TableView.getLeaderName({ state: game }) }}
      menu={menu}
      actions={
        <>
          <FreshButton variant="outline" onPress={onReview}>
            {t('play.team.reviewRole')}
          </FreshButton>

          <FreshButton className="flex-1" disabled={missing > 0} onPress={onVote}>
            {missing > 0 ? t('play.team.missing', { count: missing }) : t('play.team.vote')}
          </FreshButton>
        </>
      }
    >
      <SeatTable
        count={game.players.length}
        damage={isLastChance ? 'cracked' : undefined}
        center={
          isFull ? (
            <span>{t('play.team.full')}</span>
          ) : (
            <>
              <strong className="font-heading text-3xl leading-none font-extrabold lining-nums tall:text-count">
                {`${picked.length}/${size}`}
              </strong>

              <span>{t('play.team.picked')}</span>
            </>
          )
        }
        renderSeat={(index) => {
          const player = game.players[index];

          return (
            <Seat
              name={player.name}
              isLeader={index === game.leaderIndex}
              isPicked={picked.includes(player.id)}
              onPress={() => {
                toggle(player.id);
              }}
            />
          );
        }}
      />
    </Board>
  );
};
