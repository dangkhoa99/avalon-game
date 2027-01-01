import React from 'react';

import { AppHeader } from '@/components/app-header';
import { QuestTrack } from '@/components/quest-track';
import { RejectionTrack } from '@/components/rejection-track';
import { ScreenFrame } from '@/components/screen-frame';
import { QuestRules, type TGameState } from '@/game';
import { TableView } from '../common/table';
import { MenuHeader } from './MenuHeader';

export interface IMenu {
  onLeave: () => void;
  onHistory: () => void;
}

interface IProps {
  game: TGameState;
  title: string;
  /** "Leader: name" and the like. */
  lead: { label: string; name: string };
  actions?: React.ReactNode;
  /** The public screens between quests can be left and can open the history. */
  menu?: IMenu;
  /** Rejections matter only while a team is being chosen. */
  hasRejections?: boolean;
  children: React.ReactNode;
}

/** The public screens around the table: title, quests, leader, rejections, then the seats. */
export const Board: React.FC<IProps> = (props) => {
  const { game, title, lead, actions, menu, hasRejections = true, children } = props;

  return (
    <ScreenFrame
      top={
        <>
          {menu ? <MenuHeader title={title} menu={menu} /> : <AppHeader title={title} />}

          <QuestTrack {...TableView.getTrack({ state: game })} />

          <p className="truncate text-center leading-tight text-muted-foreground tall:text-lg big:text-[length:min(var(--text-lg),6.2cqi)] big:text-balance big:whitespace-normal">
            {lead.label}{' '}
            <b className="text-foreground big:text-[length:min(var(--text-xl),6.8cqi)]">
              {lead.name}
            </b>
          </p>

          {hasRejections ? (
            <RejectionTrack count={QuestRules.getRejectedCount({ state: game })} />
          ) : null}
        </>
      }
      actions={actions ? <div className="flex gap-2">{actions}</div> : undefined}
    >
      {children}
    </ScreenFrame>
  );
};
