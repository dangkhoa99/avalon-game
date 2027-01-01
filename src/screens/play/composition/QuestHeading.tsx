import React from 'react';

import { AppHeader } from '@/components/app-header';
import { QuestTrack } from '@/components/quest-track';
import { type TGameState } from '@/game';
import { TableView } from '../common/table';
import { type IMenu } from './Board';
import { MenuHeader } from './MenuHeader';

/** Title and quests, for screens without a leader. */
export const QuestHeading: React.FC<{ game: TGameState; title: string; menu?: IMenu }> = ({
  game,
  title,
  menu,
}) => {
  return (
    <>
      {menu ? <MenuHeader title={title} menu={menu} /> : <AppHeader title={title} />}

      <QuestTrack {...TableView.getTrack({ state: game })} isRunning={false} />
    </>
  );
};
