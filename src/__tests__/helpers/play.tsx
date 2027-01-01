import { type TGameState } from '@/game';
import { useGameStore } from '@/stores';
import { act, fireEvent, screen } from '@testing-library/react';
import { jest } from 'bun:test';
import { openApp, skipGuard } from './app';

export const openGame = (opts: { state: TGameState }) => {
  useGameStore.setState({ game: opts.state });
  openApp({ path: '/play' });
};

export const getGame = (): TGameState => {
  const { game } = useGameStore.getState();

  if (!game) {
    throw new TypeError('no game');
  }

  return game;
};

export const press = (name: string | RegExp) => {
  skipGuard();
  fireEvent.click(screen.getByRole('button', { name }));
};

export const wait = (milliseconds: number) => {
  act(() => {
    jest.advanceTimersByTime(milliseconds);
  });
};

export const FINGER = { button: 0, pointerId: 1, isPrimary: true, clientX: 0, clientY: 0 };

/** Everything a person or a screen reader can get out of the page. */
export const readPage = (): string => {
  const labels = [...document.body.querySelectorAll('[aria-label],[title],[alt],[value]')].map(
    (element) => {
      return ['aria-label', 'title', 'alt', 'value']
        .map((attribute) => {
          return element.getAttribute(attribute) ?? '';
        })
        .join(' ');
    },
  );

  return `${document.body.textContent} ${labels.join(' ')}`;
};

export const SECRET_WORDS =
  /Merlin|Percival|Servant|Assassin|Morgana|Mordred|Oberon|Minion|Evil|Good|Success|Fail|ally|unknown/;
