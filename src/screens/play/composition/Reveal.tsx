import React from 'react';

import { HoldCover } from '@/components/hold-cover';
import { SecretPanel } from '@/components/secret-panel';
import { ActionTypes, type Phases } from '@/constants';
import { type TStateIn } from '@/game';
import { useGameStore } from '@/stores';
import { useTranslation } from 'react-i18next';

interface IProps {
  game: TStateIn<typeof Phases.REVEAL>;
  onDone: () => void;
}

/** One cover and one table for the whole round, in seat order. */
export const Reveal: React.FC<IProps> = ({ game, onDone }) => {
  const { t } = useTranslation();
  const waiting = game.players.filter((player) => {
    return !game.confirmedIds.includes(player.id);
  });
  const [current, next] = waiting;

  const handleNext = () => {
    useGameStore.getState().dispatch({
      action: { type: ActionTypes.CONFIRM_REVEAL, playerId: current.id },
    });

    if (!next) {
      onDone();
    }
  };

  return (
    <HoldCover
      name={current.name}
      secretId={current.id}
      seatCount={game.players.length}
      turn={game.confirmedIds.length}
      renderSecret={() => {
        return <SecretPanel players={game.players} viewerId={current.id} />;
      }}
      nextLabel={next ? t('play.cover.next', { name: next.name }) : t('common.continue')}
      onNext={handleNext}
    />
  );
};
