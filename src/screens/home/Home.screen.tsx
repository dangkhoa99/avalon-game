import React from 'react';

import { ActionButton } from '@/components/action-button';
import { LanguageSwitcher } from '@/components/language-switcher';
import { ScreenFrame } from '@/components/screen-frame';
import { ThemeToggle } from '@/components/theme-toggle';
import { AppRoutes, Phases } from '@/constants';
import { useGo } from '@/hooks';
import { useGameStore } from '@/stores';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { Logo } from './composition/Logo';

export const HomeScreen: React.FC = () => {
  const { t } = useTranslation();
  const go = useGo();
  const game = useGameStore((state) => {
    return state.game;
  });

  const saved = game && game.phase !== Phases.FINISHED ? game : null;

  const newGame = (
    <ActionButton
      variant={saved ? 'outline' : 'default'}
      className={saved ? 'min-w-0 flex-1 px-2' : undefined}
      onClick={() => {
        // The names are on screen, and the first one focused, before the tap is over: iOS opens
        // the keyboard for no later focus.
        flushSync(() => {
          go({ to: AppRoutes.SETUP });
        });
      }}
    >
      {t('home.newGame')}
    </ActionButton>
  );

  const rules = (
    <ActionButton
      variant="outline"
      className={saved ? 'min-w-0 flex-1 px-2' : undefined}
      onClick={() => {
        go({ to: AppRoutes.RULES });
      }}
    >
      {t('home.rules')}
    </ActionButton>
  );

  return (
    <ScreenFrame
      isCentered
      top={
        <header className="flex items-center justify-between gap-2">
          <LanguageSwitcher />

          <ThemeToggle />
        </header>
      }
      actions={
        saved ? (
          <>
            <ActionButton
              onClick={() => {
                go({ to: AppRoutes.PLAY });
              }}
            >
              <span className="flex flex-col">
                {t('home.continue')}

                <small className="text-sm font-medium">
                  {t('home.saved', { count: saved.players.length, quest: saved.quests.length })}
                </small>
              </span>
            </ActionButton>

            <div className="flex gap-2">
              {newGame}

              {rules}
            </div>
          </>
        ) : (
          <>
            {newGame}

            {rules}
          </>
        )
      }
    >
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-1 text-center">
        <Logo />

        <h1 className="font-heading text-[min(3.75rem,20cqw)] leading-tight font-extrabold">
          {t('app.title')}
        </h1>

        <p className="max-w-[17em] text-lg leading-tight text-balance text-muted-foreground">
          {t('app.tagline')}
        </p>
      </div>
    </ScreenFrame>
  );
};
