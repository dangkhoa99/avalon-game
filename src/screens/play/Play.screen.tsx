import React from 'react';

import { ActionButton } from '@/components/action-button';
import { AppHeader } from '@/components/app-header';
import { RoundTable } from '@/components/round-table';
import { ScreenFrame } from '@/components/screen-frame';
import { AppRoutes } from '@/constants';
import { useGo } from '@/hooks';
import { useGameStore } from '@/stores';
import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router-dom';

export const PlayScreen: React.FC = () => {
  const { t } = useTranslation();
  const go = useGo();
  const game = useGameStore((state) => {
    return state.game;
  });

  if (!game) {
    return <Navigate to={AppRoutes.HOME} replace />;
  }

  return (
    <ScreenFrame
      top={<AppHeader title={t('play.table.place')} />}
      actions={
        <ActionButton
          onClick={() => {
            go({ to: AppRoutes.HOME });
          }}
        >
          {t('play.end.home')}
        </ActionButton>
      }
    >
      <RoundTable seatCount={game.players.length} turn={0} className="m-auto size-full" />
    </ScreenFrame>
  );
};
