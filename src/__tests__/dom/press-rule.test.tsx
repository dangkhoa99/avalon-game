import { Phases, Roles, Sides } from '@/constants';
import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, jest, test } from 'bun:test';
import { resetApp, skipGuard, skipTime } from '../helpers/app';
import { GamePlay } from '../helpers/game-play';
import { FINGER, getGame, openGame, wait } from '../helpers/play';
import { States } from '../helpers/states';

beforeEach(async () => {
  await resetApp();
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

const find = (name: string | RegExp) => {
  return screen.getByRole<HTMLButtonElement>('button', { name });
};

const tap = (name: string | RegExp) => {
  const button = find(name);
  fireEvent.pointerDown(button, FINGER);
  fireEvent.click(button, { detail: 1 });
};

/** The second press of a slow double tap, 400 ms after the button showed up. */
const early = (name: string | RegExp) => {
  skipTime(400);
  tap(name);
};

const late = (name: string | RegExp) => {
  skipGuard();
  tap(name);
};

const holdAndLift = () => {
  const hold = find(/^Hold\s+to see$/);
  fireEvent.pointerDown(hold, FINGER);
  fireEvent.pointerUp(hold, FINGER);
};

const has = (name: string | RegExp) => {
  return screen.queryByRole('button', { name }) !== null;
};

const isPromptUp = () => {
  return screen.queryByRole('heading', { name: 'Put the phone on the table' }) !== null;
};

describe('the second press of a double tap', () => {
  test('does not stop the countdown it started', () => {
    openGame({ state: States.inTeam({ count: 5 }) });
    late('Player 1');
    late('Player 2');
    late('Vote');

    early('Stop, change the team');

    expect(has('Stop, change the team')).toBe(true);
    late('Stop, change the team');
    expect(has('Stop, change the team')).toBe(false);
  });

  test('does not skip the prompt after the last role', () => {
    openGame({ state: GamePlay.create({ count: 5 }) });

    for (let seat = 0; seat < 5; seat += 1) {
      holdAndLift();
      late(seat < 4 ? /^Pass to/ : 'Continue');
    }

    early('Choose the first team');

    expect(isPromptUp()).toBe(true);
    late('Choose the first team');
    expect(isPromptUp()).toBe(false);
  });

  test('does not skip the prompt after a role is looked at again', () => {
    openGame({ state: States.inTeam({ count: 5 }) });
    late('My role');
    late('Player 3');
    holdAndLift();
    late('Continue');

    early('Back to the team');

    expect(isPromptUp()).toBe(true);
  });

  test('does not skip the prompt after the Lady is handed over', () => {
    openGame({ state: States.inLadyResult({ side: Sides.GOOD }) });
    holdAndLift();
    late('Hand her over');

    early('Continue');

    expect(isPromptUp()).toBe(true);
  });

  test('does not skip the intro of the assassination', () => {
    openGame({ state: States.inResult({ fails: [0, 0, 0] }) });
    late('Turn the cards');
    wait(5000);
    late('Continue');

    early('I am the Assassin');

    expect(has('I am the Assassin')).toBe(true);
  });

  test('does not close the dialog it opened, by tap or by Enter', () => {
    openGame({ state: States.inTeam({ count: 5 }) });
    late('Leave the game');
    const stay = find('Stay');

    // The second Enter lands on the button that has the focus.
    act(() => {
      fireEvent.keyDown(stay, { key: 'Enter' });
      stay.click();
    });

    expect(screen.getByRole('alertdialog').hasAttribute('data-open')).toBe(true);
  });
});

describe('the confirm button of a dialog', () => {
  const confirmTwice = (name: string) => {
    const confirm = screen.getAllByRole<HTMLButtonElement>('button', { name }).at(-1);
    const errors: unknown[] = [];

    const onError = (event: ErrorEvent) => {
      errors.push(event.error);
      event.preventDefault();
    };

    window.addEventListener('error', onError);
    skipGuard();

    act(() => {
      confirm?.click();
      confirm?.click();
    });

    window.removeEventListener('error', onError);

    return errors;
  };

  test('names the Lady target once', () => {
    const state = States.inLady();
    openGame({ state });
    const targetId = GamePlay.getNameable({ state });
    late(
      state.players.find((player) => {
        return player.id === targetId;
      })?.name ?? '',
    );
    late('See the side');

    const errors = confirmTwice('See the side');

    expect(errors).toEqual([]);
    expect(getGame().phase).toBe(Phases.LADY_RESULT);
  });

  test('strikes once', () => {
    const state = States.inAssassination();
    openGame({ state });
    late('I am the Assassin');
    const merlin = state.players.find((player) => {
      return player.role === Roles.MERLIN;
    });
    late(merlin?.name ?? '');
    late('Name');

    const errors = confirmTwice('Name this player');

    expect(errors).toEqual([]);
    expect(getGame().phase).toBe(Phases.FINISHED);
  });
});
