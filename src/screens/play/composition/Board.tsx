import React from 'react';

import { AppHeader } from '@/components/app-header';
import { QuestTrack } from '@/components/quest-track';
import { RejectionTrack } from '@/components/rejection-track';
import { ScreenFrame } from '@/components/screen-frame';
import { QuestRules, type TGameState } from '@/game';
import { TableView } from '../common/table';

interface IProps {
  game: TGameState;
  title: string;
  /** "Leader: name" and the like. */
  lead: { label: string; name: string };
  actions: React.ReactNode;
  children: React.ReactNode;
}

/** The public screens around the table: title, quests, leader, rejections, then the seats. */
export const Board: React.FC<IProps> = ({ game, title, lead, actions, children }) => {
  return (
    <ScreenFrame
      top={
        <>
          <AppHeader title={title} />

          <QuestTrack {...TableView.getTrack({ state: game })} />

          <p className="truncate text-center leading-tight text-muted-foreground tall:text-lg">
            {lead.label} <b className="text-foreground">{lead.name}</b>
          </p>

          <RejectionTrack count={QuestRules.getRejectedCount({ state: game })} />
        </>
      }
      actions={<div className="flex gap-2">{actions}</div>}
    >
      {children}
    </ScreenFrame>
  );
};
