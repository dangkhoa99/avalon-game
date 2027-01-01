import React, { useState } from 'react';

import { FreshButton } from '@/components/action-button';
import { ActionTypes, Phases, QuestLimits, SideKeys, Sides } from '@/constants';
import { GameEngine, QuestRules, type TGameAction, type TStateIn } from '@/game';
import { useGameStore } from '@/stores';
import { useTranslation } from 'react-i18next';
import { TableView } from '../common/table';
import { Board } from './Board';
import { VoteSeats } from './VoteSeats';

interface IProps {
  game: TStateIn<typeof Phases.VOTE>;
  onRecount: () => void;
  onSubmitted: () => void;
}

/**
 * Marking, then the result of the draft. The votes are sent only when the result is left, so
 * counting again or fixing them costs no rejection.
 */
export const Vote: React.FC<IProps> = ({ game, onRecount, onSubmitted }) => {
  const { t } = useTranslation();
  const [rejected, setRejected] = useState<string[]>([]);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const action: TGameAction = {
    type: ActionTypes.SUBMIT_VOTES,
    votes: Object.fromEntries(
      game.players.map((player) => {
        return [player.id, !rejected.includes(player.id)];
      }),
    ),
  };

  const toggle = (playerId: string) => {
    setRejected(
      rejected.includes(playerId)
        ? rejected.filter((id) => {
            return id !== playerId;
          })
        : [...rejected, playerId],
    );
  };

  if (!isConfirmed) {
    const isLastChance =
      QuestRules.getRejectedCount({ state: game }) === QuestLimits.MAX_REJECTIONS - 1;

    return (
      <Board
        key="mark"
        game={game}
        title={t('play.vote.title')}
        lead={{ label: t('play.team.leader'), name: TableView.getLeaderName({ state: game }) }}
        actions={
          <>
            <FreshButton variant="outline" onPress={onRecount}>
              {t('play.vote.recount')}
            </FreshButton>

            <FreshButton
              className="flex-1"
              onPress={() => {
                setIsConfirmed(true);
              }}
            >
              {t('play.vote.confirm')}
            </FreshButton>
          </>
        }
      >
        <VoteSeats
          game={game}
          leaderIndex={game.leaderIndex}
          team={game.team}
          rejected={rejected}
          damage={isLastChance ? 'cracked' : undefined}
          onToggle={toggle}
        />
      </Board>
    );
  }

  // The engine on the draft says how it ends.
  const outcome = GameEngine.reduce({ state: game, action });
  let title = 'play.vote.rejected';
  let next = 'play.vote.nextTeam';
  let lead = {
    label: t('play.vote.nextLeader'),
    name: TableView.getLeaderName({ state: outcome }),
  };

  if (outcome.phase === Phases.QUEST) {
    title = 'play.vote.approved';
    next = 'play.vote.goQuest';
    lead = { label: t('play.team.leader'), name: TableView.getLeaderName({ state: game }) };
  }

  if (outcome.phase === Phases.FINISHED) {
    title = 'play.vote.fifth';
    next = 'play.end.show';
    lead = { label: '', name: t(SideKeys.WINS[Sides.EVIL]) };
  }

  return (
    <Board
      key="result"
      game={outcome}
      title={t(title)}
      lead={lead}
      actions={
        <>
          <FreshButton
            variant="outline"
            onPress={() => {
              setIsConfirmed(false);
            }}
          >
            {t('play.vote.edit')}
          </FreshButton>

          <FreshButton
            isGuarded
            className="flex-1"
            onPress={() => {
              useGameStore.getState().dispatch({ action });
              onSubmitted();
            }}
          >
            {t(next)}
          </FreshButton>
        </>
      }
    >
      <VoteSeats
        game={game}
        leaderIndex={game.leaderIndex}
        team={game.team}
        rejected={rejected}
        damage={outcome.phase === Phases.FINISHED ? 'broken' : undefined}
        isApproved={outcome.phase === Phases.QUEST}
      />
    </Board>
  );
};
