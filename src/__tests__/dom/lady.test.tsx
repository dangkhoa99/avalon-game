import { Phases, Sides } from '@/constants';
import { LadyRules } from '@/game';
import { cleanup, fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, jest, test } from 'bun:test';
import { resetApp, skipGuard } from '../helpers/app';
import { GamePlay } from '../helpers/game-play';
import { FINGER, getGame, openGame, press, readPage, SECRET_WORDS, wait } from '../helpers/play';
import { States } from '../helpers/states';

beforeEach(async () => {
  await resetApp();
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

const ROLE_WORDS = /Merlin|Percival|Servant|Assassin|Morgana|Mordred|Oberon|Minion/;

const leaveResult = () => {
  press('Turn the cards');

  for (let second = 0; second < 6; second += 1) {
    wait(1000);
  }

  press('Continue');
  wait(500);
};

const getName = (playerId = '') => {
  return (
    getGame().players.find((player) => {
      return player.id === playerId;
    })?.name ?? ''
  );
};

const seat = (name: string) => {
  return screen.getByRole('button', { name: new RegExp(`^${name}\\b`) });
};

const holdButton = () => {
  return screen.getByRole('button', { name: /^(Hold\s+to see|Lift\s+to hide)$/ });
};

describe('lady of the lake', () => {
  test.each([
    ['after quest 1', [0], true, 'Pick 3 players'],
    ['after quest 2', [0, 1], true, 'Lady of the Lake'],
    ['after quest 3', [0, 1, 0], true, 'Lady of the Lake'],
    ['after quest 4', [0, 1, 0, 2], true, 'Lady of the Lake'],
    ['after quest 2 without her', [0, 1], false, 'Pick 3 players'],
  ])('%s the next screen is the right one', (_when, fails, hasLady, title) => {
    openGame({ state: States.inResult({ fails, hasLady }) });

    leaveResult();

    expect(screen.getByRole('heading', { level: 1, name: title })).toBeDefined();
  });

  test('whoever has held her is refused with the reason', () => {
    openGame({ state: States.inLady() });
    const holder = getName(LadyRules.getHolderId({ state: getGame() }) ?? '');
    expect(screen.getByText('Held by:', { exact: false }).textContent).toContain(holder);

    fireEvent.click(seat(holder));

    expect(screen.getByText('This player has held her already')).toBeDefined();
    expect(seat(holder).getAttribute('aria-disabled')).toBe('true');
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'See the side' }).disabled).toBe(
      true,
    );
  });

  test('she asks once, and only then is the side there for the holder', () => {
    openGame({ state: States.inLady() });
    const target = getName(GamePlay.getNameable({ state: getGame() }));

    fireEvent.click(seat(target));
    press('See the side');
    expect(getGame().phase).toBe(Phases.LADY);
    const dialog = screen.getByRole('alertdialog');
    skipGuard();
    fireEvent.click(within(dialog).getByRole('button', { name: 'See the side' }));

    expect(getGame().phase).toBe(Phases.LADY_RESULT);
  });

  test.each([
    [Sides.GOOD, 'Good'],
    [Sides.EVIL, 'Evil'],
  ] as const)(
    'the cover and a reload hold no side; held, the holder reads %s only',
    (side, word) => {
      openGame({ state: States.inLadyResult({ side }) });
      expect(readPage()).not.toMatch(SECRET_WORDS);
      cleanup();
      openGame({ state: getGame() });
      expect(readPage()).not.toMatch(SECRET_WORDS);

      fireEvent.pointerDown(holdButton(), FINGER);

      expect(screen.getByText(word)).toBeDefined();
      expect(readPage()).not.toMatch(ROLE_WORDS);
      fireEvent.pointerUp(holdButton(), FINGER);
      expect(readPage()).not.toMatch(SECRET_WORDS);
    },
  );

  test('handing her over moves her to the player looked at', () => {
    openGame({ state: States.inLadyResult({ side: Sides.GOOD }) });
    const state = getGame();
    const target = state.phase === Phases.LADY_RESULT ? state.targetId : '';
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Hand her over' }).disabled).toBe(
      true,
    );

    fireEvent.pointerDown(holdButton(), FINGER);
    fireEvent.pointerUp(holdButton(), FINGER);
    press('Hand her over');
    wait(500);

    expect(screen.getByText('The Lady is now with', { exact: false }).textContent).toContain(
      getName(target),
    );
    expect(LadyRules.getHolderId({ state: getGame() })).toBe(target);
    press('Continue');
    wait(500);
    expect(getGame().phase).toBe(Phases.TEAM);
  });
});
