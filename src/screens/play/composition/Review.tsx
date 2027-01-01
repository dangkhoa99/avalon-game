import React, { useState } from 'react';

import { AppHeader } from '@/components/app-header';
import { HoldCover } from '@/components/hold-cover';
import { ScreenFrame } from '@/components/screen-frame';
import { Seat, SeatTable } from '@/components/seat-table';
import { SecretPanel } from '@/components/secret-panel';
import { TablePrompt } from '@/components/table-prompt';
import { type TGameState } from '@/game';
import { useTranslation } from 'react-i18next';
import { TableView } from '../common/table';

/** Who forgot taps their own seat, looks behind their own cover and hands the phone back. */
export const Review: React.FC<{ game: TGameState; onClose: () => void }> = ({ game, onClose }) => {
  const { t } = useTranslation();
  const [viewerId, setViewerId] = useState('');
  const [isDone, setIsDone] = useState(false);

  if (isDone) {
    return (
      <TablePrompt
        seatCount={game.players.length}
        text={t('play.review.done')}
        actionLabel={t('play.review.back')}
        onAction={onClose}
      />
    );
  }

  if (viewerId) {
    return (
      <HoldCover
        name={TableView.getName({ state: game, playerId: viewerId })}
        secretId={viewerId}
        seatCount={game.players.length}
        turn={0}
        renderSecret={() => {
          return <SecretPanel players={game.players} viewerId={viewerId} />;
        }}
        nextLabel={t('common.continue')}
        onNext={() => {
          setIsDone(true);
        }}
      />
    );
  }

  return (
    <ScreenFrame top={<AppHeader title={t('play.review.title')} onBack={onClose} />}>
      <SeatTable
        count={game.players.length}
        center={<span>{t('play.seat.tap')}</span>}
        renderSeat={(index) => {
          const player = game.players[index];

          return (
            <Seat
              name={player.name}
              onPress={() => {
                setViewerId(player.id);
              }}
            />
          );
        }}
      />
    </ScreenFrame>
  );
};
