import React, { useRef } from 'react';

import { FreshButton, IconButton } from '@/components/action-button';
import { ScreenFrame } from '@/components/screen-frame';
import {
  OptionalRoles,
  type Phases,
  SideKeys,
  Sides,
  type TSide,
  WinReasonKeys,
} from '@/constants';
import { PlayerKnowledge, type TStateIn } from '@/game';
import { cn } from '@/helpers/class-name';
import { useMoreBelow } from '@/hooks';
import { useGameStore } from '@/stores';
import { History, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SideList } from './EndSide';
import { WinArt } from './WinArt';

interface IProps {
  game: TStateIn<typeof Phases.FINISHED>;
  onHome: () => void;
  onHistory: () => void;
  onAgain: () => void;
}

/** Everything is public now: every role, and every card of every quest. */
export const End: React.FC<IProps> = ({ game, onHome, onHistory, onAgain }) => {
  const { t } = useTranslation();
  const scroller = useRef<HTMLUListElement>(null);
  const hasMore = useMoreBelow({ target: scroller });
  const reveals = PlayerKnowledge.resolveEnd({ state: game });
  const winner: TSide = game.winner;
  // The winners stand on top.
  const sides: TSide[] = [winner, ...Sides.values()];

  const playAgain = () => {
    const optionalRoles = OptionalRoles.values().filter((role) => {
      return reveals.some((reveal) => {
        return reveal.role === role;
      });
    });

    onAgain();
    useGameStore.getState().start({
      seats: game.players.map(({ id, name }) => {
        return { id, name };
      }),
      optionalRoles,
      hasLady: game.lady !== null,
    });
  };

  return (
    <ScreenFrame
      top={
        <>
          <header className="flex items-center justify-between">
            <IconButton aria-label={t('play.end.home')} onClick={onHome}>
              <X aria-hidden="true" />
            </IconButton>

            <WinArt reveals={reveals} winner={winner} />

            <IconButton aria-label={t('play.actions.history')} onClick={onHistory}>
              <History aria-hidden="true" />
            </IconButton>
          </header>

          <h1
            className={cn(
              'animate-[rise_400ms_var(--ease-out-soft)_300ms_backwards] text-center font-heading text-3xl leading-tight font-extrabold',
              winner === Sides.GOOD ? 'text-side-good' : 'text-side-evil',
            )}
          >
            {t(SideKeys.WINS[winner])}
          </h1>

          <p className="text-center leading-tight text-balance text-muted-foreground">
            {t(WinReasonKeys.REASON[game.reason])}
          </p>
        </>
      }
      actions={
        <FreshButton isGuarded onPress={playAgain}>
          {t('play.end.again')}
        </FreshButton>
      }
    >
      <ul
        ref={scroller}
        className={cn(
          'min-h-0 flex-1 scroller big:w-full big:max-w-180 big:self-center',
          hasMore && 'fade-more',
        )}
      >
        {[...new Set(sides)].map((side) => {
          return <SideList key={side} game={game} reveals={reveals} side={side} />;
        })}
      </ul>
    </ScreenFrame>
  );
};
