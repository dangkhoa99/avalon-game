import React, { useState } from 'react';

import { ScreenTransition } from '@/components/screen-transition';
import { TablePrompt } from '@/components/table-prompt';
import { ActionTypes, AppRoutes, Phases } from '@/constants';
import { type TGameState } from '@/game';
import { useGo } from '@/hooks';
import { useGameStore } from '@/stores';
import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router-dom';
import { Steps, type TStep } from './common/steps';
import { TableView } from './common/table';
import { Countdown } from './composition/Countdown';
import { Quest } from './composition/Quest';
import { Result } from './composition/Result';
import { Reveal } from './composition/Reveal';
import { Team } from './composition/Team';
import { Vote } from './composition/Vote';

const Play: React.FC<{ game: TGameState }> = ({ game }) => {
  const { t } = useTranslation();
  const go = useGo();
  const [step, setStep] = useState<TStep>(Steps.SAVED);
  const [picked, setPicked] = useState<string[]>([]);

  const showSaved = () => {
    setStep(Steps.SAVED);
  };

  // In seat order, so the order of the taps tells nothing.
  const team = game.players.flatMap((player) => {
    return picked.includes(player.id) ? [player.id] : [];
  });

  const renderStep = (): { key: string; node: React.ReactNode } => {
    if (step === Steps.COUNTING) {
      const isFirst = game.phase === Phases.TEAM;

      return {
        key: 'count',
        node: (
          <Countdown
            game={game}
            team={game.phase === Phases.VOTE ? game.team : team}
            onStop={showSaved}
            onDone={() => {
              if (isFirst) {
                useGameStore
                  .getState()
                  .dispatch({ action: { type: ActionTypes.PROPOSE_TEAM, team } });
              }

              showSaved();
            }}
          />
        ),
      };
    }

    if (game.phase === Phases.REVEAL) {
      return {
        key: 'reveal',
        node: (
          <Reveal
            game={game}
            onDone={() => {
              setStep(Steps.TO_TABLE);
            }}
          />
        ),
      };
    }

    if (game.phase === Phases.TEAM && step === Steps.TO_TABLE) {
      return {
        key: 'revealed',
        node: (
          <TablePrompt
            seatCount={game.players.length}
            text={
              <>
                {t('play.reveal.done')} {t('play.team.leader')}{' '}
                <b className="text-foreground">{TableView.getLeaderName({ state: game })}</b>
              </>
            }
            actionLabel={t('play.reveal.start')}
            onAction={showSaved}
          />
        ),
      };
    }

    if (game.phase === Phases.TEAM) {
      return {
        key: 'team',
        node: (
          <Team
            game={game}
            picked={picked}
            onPick={setPicked}
            onVote={() => {
              setStep(Steps.COUNTING);
            }}
          />
        ),
      };
    }

    if (game.phase === Phases.VOTE) {
      return {
        key: 'vote',
        node: (
          <Vote
            game={game}
            onRecount={() => {
              setStep(Steps.COUNTING);
            }}
            onSubmitted={() => {
              setPicked([]);
              showSaved();
            }}
          />
        ),
      };
    }

    if (game.phase === Phases.QUEST) {
      return { key: 'quest', node: <Quest game={game} /> };
    }

    if (game.phase === Phases.QUEST_RESULT && step === Steps.TURNING) {
      return { key: 'result', node: <Result game={game} onContinue={showSaved} /> };
    }

    if (game.phase === Phases.QUEST_RESULT) {
      return {
        key: 'all-played',
        node: (
          <TablePrompt
            seatCount={game.players.length}
            text={t('play.quest.allPlayed')}
            actionLabel={t('play.quest.turn')}
            onAction={() => {
              setStep(Steps.TURNING);
            }}
          />
        ),
      };
    }

    // The Lady, the assassination and the end come next.
    return {
      key: 'later',
      node: (
        <TablePrompt
          seatCount={game.players.length}
          actionLabel={t('play.end.home')}
          onAction={() => {
            go({ to: AppRoutes.HOME });
          }}
        />
      ),
    };
  };

  const current = renderStep();

  return (
    <ScreenTransition screenKey={current.key} isBack={false}>
      {current.node}
    </ScreenTransition>
  );
};

/**
 * One history entry for the whole game: the browser's back button leaves `/play` and can bring
 * back neither a secret nor a step that is done. Coming back opens what the saved game says.
 */
export const PlayScreen: React.FC = () => {
  const game = useGameStore((state) => {
    return state.game;
  });

  if (!game) {
    return <Navigate to={AppRoutes.HOME} replace />;
  }

  return <Play game={game} />;
};
