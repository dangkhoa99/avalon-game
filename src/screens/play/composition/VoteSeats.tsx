import React from 'react';

import { Seat, SeatTable } from '@/components/seat-table';
import { type TGameState } from '@/game';
import { ThumbsDown, ThumbsUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface IProps {
  game: TGameState;
  leaderIndex: number;
  team: readonly string[];
  rejected: readonly string[];
  damage?: 'cracked' | 'broken';
  isApproved?: boolean;
  onToggle?: (playerId: string) => void;
}

/** The table with every thumb on it; the score sits in the middle. */
export const VoteSeats: React.FC<IProps> = (props) => {
  const { t } = useTranslation();
  const { game, rejected, onToggle } = props;
  const count = game.players.length;

  return (
    <SeatTable
      count={count}
      damage={props.damage}
      isApproved={props.isApproved}
      center={
        <>
          <strong className="font-heading text-3xl leading-none font-extrabold lining-nums tabular-nums tall:text-count">
            {`${count - rejected.length}-${rejected.length}`}
          </strong>

          <span>{t('play.vote.score')}</span>
        </>
      }
      renderSeat={(index) => {
        const player = game.players[index];
        const isAgainst = rejected.includes(player.id);

        return (
          <Seat
            name={player.name}
            isLeader={index === props.leaderIndex}
            isMember={props.team.includes(player.id)}
            isAgainst={isAgainst}
            badge={{
              icon: isAgainst ? ThumbsDown : ThumbsUp,
              label: t(isAgainst ? 'play.seat.rejects' : 'play.seat.approves'),
            }}
            onPress={
              onToggle
                ? () => {
                    onToggle(player.id);
                  }
                : undefined
            }
          />
        );
      }}
    />
  );
};
