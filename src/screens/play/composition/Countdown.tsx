import React, { useEffect, useRef, useState } from 'react';

import { ActionButton } from '@/components/action-button';
import { Seat, SeatTable } from '@/components/seat-table';
import { type TGameState } from '@/game';
import { useTranslation } from 'react-i18next';
import { TableView } from '../common/table';
import { Board } from './Board';

class Count {
  static readonly FROM = 3;

  static readonly BEAT = { milliseconds: 1000 };
}

interface IProps {
  game: TGameState;
  team: readonly string[];
  onStop: () => void;
  onDone: () => void;
}

/** 3, 2, 1, "Now!", one second each; then the votes are marked. */
export const Countdown: React.FC<IProps> = ({ game, team, onStop, onDone }) => {
  const { t } = useTranslation();
  const [left, setLeft] = useState(Count.FROM);
  const done = useRef(onDone);

  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      if (left === 0) {
        done.current();

        return;
      }

      setLeft(left - 1);
    }, Count.BEAT.milliseconds);

    return () => {
      clearTimeout(timer);
    };
  }, [left]);

  return (
    <Board
      game={game}
      title={t('play.vote.countdown')}
      lead={{ label: t('play.team.leader'), name: TableView.getLeaderName({ state: game }) }}
      actions={
        <ActionButton variant="outline" className="flex-1" onClick={onStop}>
          {t('play.vote.stop')}
        </ActionButton>
      }
    >
      <SeatTable
        count={game.players.length}
        center={
          <strong
            key={left}
            className="animate-[digit_200ms_ease-out] font-heading text-6xl leading-none font-extrabold lining-nums"
          >
            {left > 0 ? left : <span className="text-2xl">{t('play.vote.now')}</span>}
          </strong>
        }
        renderSeat={(index) => {
          const player = game.players[index];

          return (
            <Seat
              name={player.name}
              isLeader={index === game.leaderIndex}
              isMember={team.includes(player.id)}
            />
          );
        }}
      />
    </Board>
  );
};
