import React, { useState } from 'react';

import { FreshButton } from '@/components/action-button';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { HoldCover } from '@/components/hold-cover';
import { Seat, SeatTable } from '@/components/seat-table';
import { ActionTypes, type Phases, SideKeys } from '@/constants';
import { LadyRules, PlayerKnowledge, type TStateIn } from '@/game';
import { useGameStore } from '@/stores';
import { Droplets } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { TableView } from '../common/table';
import { Board, type IMenu } from './Board';

/** The holder names a player, and is asked once before the side is shown. */
export const LadyPick: React.FC<{ game: TStateIn<typeof Phases.LADY>; menu: IMenu }> = ({
  game,
  menu,
}) => {
  const { t } = useTranslation();
  const [targetId, setTargetId] = useState('');
  const [isRefused, setIsRefused] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const holderId = LadyRules.getHolderId({ state: game }) ?? '';
  const name = TableView.getName({ state: game, playerId: targetId });

  return (
    <Board
      game={game}
      menu={menu}
      hasRejections={false}
      title={t('play.lady.title')}
      lead={{
        label: t('play.lady.holder'),
        name: TableView.getName({ state: game, playerId: holderId }),
      }}
      actions={
        <FreshButton
          className="flex-1"
          disabled={!targetId}
          onPress={() => {
            setIsAsking(true);
          }}
        >
          {t('play.lady.look')}
        </FreshButton>
      }
    >
      <SeatTable
        count={game.players.length}
        center={<span>{t(isRefused ? 'play.lady.refused' : 'play.lady.pick')}</span>}
        renderSeat={(index) => {
          const player = game.players[index];
          const canName = LadyRules.canName({ state: game, playerId: player.id });

          return (
            <Seat
              name={player.name}
              refusal={canName ? undefined : t('play.lady.held')}
              badge={
                player.id === holderId ? { icon: Droplets, label: t('play.lady.title') } : undefined
              }
              isPicked={player.id === targetId}
              onPress={() => {
                setIsRefused(!canName);

                if (canName) {
                  setTargetId(player.id);
                }
              }}
            />
          );
        }}
      />

      <ConfirmDialog
        isOpen={isAsking}
        title={t('play.lady.confirmTitle', { name })}
        text={t('play.lady.confirmText', { name })}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('play.lady.look')}
        onCancel={() => {
          setIsAsking(false);
        }}
        onConfirm={() => {
          setIsAsking(false);
          useGameStore
            .getState()
            .dispatch({ action: { type: ActionTypes.USE_LADY, playerId: targetId } });
        }}
      />
    </Board>
  );
};

/** The holder's cover: the side in plain words, nothing else. */
export const LadyCover: React.FC<{
  game: TStateIn<typeof Phases.LADY_RESULT>;
  onPassed: () => void;
}> = ({ game, onPassed }) => {
  const { t } = useTranslation();
  const holderId = LadyRules.getHolderId({ state: game }) ?? '';

  return (
    <HoldCover
      name={TableView.getName({ state: game, playerId: holderId })}
      secretId={holderId}
      seatCount={game.players.length}
      turn={0}
      renderSecret={() => {
        const side = PlayerKnowledge.resolveLadySide({ state: game });

        return (
          <div className="hand absolute inset-0 m-auto flex max-h-65 flex-col justify-center gap-2 rounded-3xl bg-card px-6 text-secret big:max-w-105">
            <p className="truncate font-heading text-2xl leading-tight font-bold">
              {TableView.getName({ state: game, playerId: game.targetId })}
            </p>

            <p className="text-lg leading-tight">{t(SideKeys.SIDE_NAME[side])}</p>

            <p className="mt-3 min-h-[3.45em] leading-tight">{t('play.lady.mayLie')}</p>
          </div>
        );
      }}
      nextLabel={t('play.lady.passOn')}
      onNext={() => {
        onPassed();
        useGameStore.getState().dispatch({ action: { type: ActionTypes.CONTINUE } });
      }}
    />
  );
};
