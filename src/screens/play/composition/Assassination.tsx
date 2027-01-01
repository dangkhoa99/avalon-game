import React, { useEffect, useState } from 'react';

import { ActionButton, FreshButton } from '@/components/action-button';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { RoundTable } from '@/components/round-table';
import { ScreenFrame } from '@/components/screen-frame';
import { Seat, SeatMarks, SeatTable } from '@/components/seat-table';
import { ActionTypes, type Phases, WinReasons } from '@/constants';
import { AssassinationRules, type TStateIn } from '@/game';
import { useGameStore } from '@/stores';
import { useTranslation } from 'react-i18next';
import { TableView } from '../common/table';
import { type IMenu } from './Board';
import { QuestHeading } from './QuestHeading';

/** The answer comes after the same wait, hit or miss. */
const ANSWER = { milliseconds: 1800 };

interface IProps {
  game: TStateIn<typeof Phases.ASSASSINATION>;
  menu: IMenu;
  /** Called before the name is sent, so the end screen does not flash up first. */
  onStrike: () => void;
}

/** The app names no evil player: the table talks, then the Assassin takes the phone. */
export const Assassination: React.FC<IProps> = ({ game, menu, onStrike }) => {
  const { t } = useTranslation();
  const [isPicking, setIsPicking] = useState(false);
  const [targetId, setTargetId] = useState('');
  const [isRefused, setIsRefused] = useState(false);
  const [isAsking, setIsAsking] = useState(false);

  if (!isPicking) {
    return (
      <ScreenFrame
        key="intro"
        top={<QuestHeading game={game} title={t('play.assassin.title')} menu={menu} />}
        actions={
          <>
            <p className="text-center leading-snug text-pretty">{t('play.assassin.intro')}</p>

            <FreshButton
              onPress={() => {
                setIsPicking(true);
              }}
            >
              {t('play.assassin.start')}
            </FreshButton>
          </>
        }
      >
        <RoundTable
          seatCount={game.players.length}
          turn={0}
          className="absolute inset-0 m-auto size-full big:max-h-205"
        />
      </ScreenFrame>
    );
  }

  const name = TableView.getName({ state: game, playerId: targetId });

  return (
    <ScreenFrame
      key="pick"
      top={<QuestHeading game={game} title={t('play.assassin.pick')} menu={menu} />}
      actions={
        <FreshButton
          disabled={!targetId}
          onPress={() => {
            setIsAsking(true);
          }}
        >
          {t('play.assassin.name')}
        </FreshButton>
      }
    >
      <SeatTable
        count={game.players.length}
        center={<span>{t(isRefused ? 'play.assassin.self' : 'play.seat.tap')}</span>}
        renderSeat={(index) => {
          const player = game.players[index];

          return (
            <Seat
              name={player.name}
              isPicked={player.id === targetId}
              onPress={() => {
                const canName = AssassinationRules.canName({ state: game, playerId: player.id });
                setIsRefused(!canName);
                setTargetId(canName ? player.id : '');
              }}
            />
          );
        }}
      />

      <ConfirmDialog
        isOpen={isAsking}
        isDestructive
        title={t('play.assassin.confirmTitle', { name })}
        text={t('play.assassin.confirmText')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('play.assassin.confirm')}
        onCancel={() => {
          setIsAsking(false);
        }}
        onConfirm={() => {
          setIsAsking(false);
          onStrike();
          useGameStore
            .getState()
            .dispatch({ action: { type: ActionTypes.ASSASSINATE, playerId: targetId } });
        }}
      />
    </ScreenFrame>
  );
};

interface IStrikeProps {
  game: TStateIn<typeof Phases.FINISHED>;
  onDone: () => void;
}

export const Strike: React.FC<IStrikeProps> = ({ game, onDone }) => {
  const { t } = useTranslation();
  const [isAnswered, setIsAnswered] = useState(false);
  const targetId = 'targetId' in game ? game.targetId : '';
  const isHit = game.reason === WinReasons.MERLIN_ASSASSINATED;

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAnswered(true);
    }, ANSWER.milliseconds);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  const getMark = (playerId: string) => {
    if (playerId !== targetId) {
      return SeatMarks.OTHER;
    }

    if (!isAnswered) {
      return SeatMarks.NAMED;
    }

    return isHit ? SeatMarks.HIT : SeatMarks.MISS;
  };

  return (
    <ScreenFrame
      top={<QuestHeading game={game} title={t('play.assassin.title')} />}
      actions={
        isAnswered ? (
          <FreshButton onPress={onDone}>{t('play.end.show')}</FreshButton>
        ) : (
          <ActionButton disabled>{t('play.end.show')}</ActionButton>
        )
      }
    >
      <SeatTable
        count={game.players.length}
        center={
          isAnswered ? (
            <strong className="animate-[digit_200ms_ease-out] font-heading text-[length:min(var(--text-2xl),7cqw)] leading-tight font-extrabold">
              {t(isHit ? 'play.assassin.hit' : 'play.assassin.miss')}
            </strong>
          ) : null
        }
        renderSeat={(index) => {
          const player = game.players[index];

          return <Seat name={player.name} mark={getMark(player.id)} />;
        }}
      />
    </ScreenFrame>
  );
};
