import React, { useState } from 'react';

import { FreshButton } from '@/components/action-button';
import { CoverHeading } from '@/components/hold-cover';
import { QuestChoice } from '@/components/quest-card';
import { RoundTable } from '@/components/round-table';
import { ScreenFrame } from '@/components/screen-frame';
import { ActionTypes, type Phases, QuestCards, type TQuestCard } from '@/constants';
import { QuestRules, type TStateIn } from '@/game';
import { useGameStore } from '@/stores';
import { useTranslation } from 'react-i18next';
import { TableView } from '../common/table';

/** The team passes the phone: a cover each, then the two cards. */
export const Quest: React.FC<{ game: TStateIn<typeof Phases.QUEST> }> = ({ game }) => {
  const { t } = useTranslation();
  const [openId, setOpenId] = useState('');
  const team = QuestRules.getTeam({ state: game });
  // Whoever may still play Success has not played yet.
  const waiting = team.filter((playerId) => {
    return QuestRules.canPlay({ state: game, playerId, card: QuestCards.SUCCESS });
  });
  const [memberId] = waiting;
  const turn = team.length - waiting.length;
  const name = TableView.getName({ state: game, playerId: memberId });

  if (openId !== memberId) {
    return (
      <ScreenFrame
        key={`cover-${memberId}`}
        isCompact
        top={
          <CoverHeading
            name={name}
            note={t('play.quest.progress', {
              n: QuestRules.getQuestIndex({ state: game }) + 1,
              index: turn + 1,
              count: team.length,
            })}
          />
        }
        actions={
          <FreshButton
            isQuick
            className="mx-auto size-27 tall:size-31 short:size-23 big:size-33 big:text-[length:22px]"
            onPress={() => {
              setOpenId(memberId);
            }}
          >
            {t('play.quest.open')}
          </FreshButton>
        }
      >
        <RoundTable
          seatCount={team.length}
          turn={turn}
          from={Math.max(turn - 1, 0)}
          className="absolute inset-0 m-auto size-full big:max-h-205"
        />
      </ScreenFrame>
    );
  }

  const canPlay = (card: TQuestCard) => {
    return QuestRules.canPlay({ state: game, playerId: memberId, card });
  };

  return (
    <ScreenFrame
      key={`pick-${memberId}`}
      isCompact
      isSplit
      top={
        <>
          <h1 className="mt-3 text-center font-heading text-2xl leading-tight font-bold">
            {t('play.quest.title')}
          </h1>

          <p className="truncate text-center font-bold">{name}</p>
        </>
      }
    >
      <QuestChoice
        canPlay={canPlay}
        onPlay={(card) => {
          useGameStore.getState().dispatch({
            action: { type: ActionTypes.PLAY_CARD, playerId: memberId, card },
          });
        }}
      />
    </ScreenFrame>
  );
};
