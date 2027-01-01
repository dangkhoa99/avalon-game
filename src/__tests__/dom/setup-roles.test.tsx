import { Phases, Roles } from '@/constants';
import { useGameStore, useSetupStore } from '@/stores';
import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'bun:test';
import { getButton, NAMES, openApp, resetApp, seatNames, skipGuard } from '../helpers/app';

beforeEach(resetApp);

const getSwitch = (name: RegExp) => {
  return screen.getByRole('switch', { name });
};

const getOn = () => {
  return screen
    .getAllByRole('switch')
    .filter((control) => {
      return control.getAttribute('aria-checked') === 'true';
    })
    .map((control) => {
      return control.querySelector('b')?.textContent;
    });
};

const isPressed = (name: string) => {
  return getButton(name).getAttribute('aria-pressed') === 'true';
};

const getDealt = () => {
  const { game } = useGameStore.getState();

  return game?.players.map((player) => {
    return player.role;
  });
};

describe('roles', () => {
  test('opened without names, it goes back to the names', async () => {
    openApp({ path: '/setup/roles' });

    await screen.findByRole('heading', { name: 'Players' });
  });

  test('the suggested and basic sets switch the roles', async () => {
    seatNames({ count: 7 });
    const { user } = openApp({ path: '/setup/roles' });
    expect(getOn()).toEqual(['Percival', 'Morgana', 'Mordred']);
    expect(isPressed('Suggested')).toBe(true);

    await user.click(getButton('Basic'));
    expect(getOn()).toEqual([]);
    expect(isPressed('Basic')).toBe(true);

    await user.click(getButton('Suggested'));
    expect(getOn()).toEqual(['Percival', 'Morgana', 'Mordred']);
  });

  test('a set changed by hand lights neither preset', async () => {
    seatNames({ count: 7 });
    const { user } = openApp({ path: '/setup/roles' });

    await user.click(getSwitch(/^Mordred/));

    expect(isPressed('Suggested')).toBe(false);
    expect(isPressed('Basic')).toBe(false);
  });

  test('a new player count reloads the suggested set', () => {
    seatNames({ count: 10 });
    openApp({ path: '/setup/roles' });

    expect(getOn()).toEqual(['Percival', 'Morgana', 'Mordred', 'Oberon']);
  });

  test('a set edited by hand survives a new player count', async () => {
    seatNames({ count: 7 });
    const { user } = openApp({ path: '/setup/roles' });
    await user.click(getSwitch(/^Mordred/));

    await user.click(getButton('Back'));
    const result = await screen.findByRole('button', { name: 'Add a player' });
    await user.click(result);
    await user.type(screen.getByRole('textbox', { name: 'Name of player 8' }), 'Khoa');
    await user.click(getButton('Choose roles'));

    await screen.findByRole('switch', { name: /^Mordred/ });
    expect(getOn()).toEqual(['Percival', 'Morgana']);
  });

  test('too many evil roles block the deal', async () => {
    seatNames({ count: 5 });
    const { user } = openApp({ path: '/setup/roles' });

    await user.click(getSwitch(/^Mordred/));

    expect(screen.getByText('Evil has only 2 places. Turn a role off.')).toBeDefined();
    expect(getButton('Deal roles').disabled).toBe(true);
  });

  test('Morgana without Percival is advised against but may be dealt', async () => {
    seatNames({ count: 7 });
    const { user } = openApp({ path: '/setup/roles' });

    await user.click(getSwitch(/^Percival/));

    expect(screen.getByText(/without him Morgana has no effect/)).toBeDefined();
    expect(getButton('Deal roles').disabled).toBe(false);
  });

  test('Percival alone at a table of five is advised against', async () => {
    seatNames({ count: 5 });
    const { user } = openApp({ path: '/setup/roles' });

    await user.click(getSwitch(/^Morgana/));

    expect(screen.getByText(/add Mordred or Morgana/)).toBeDefined();
    expect(getButton('Deal roles').disabled).toBe(false);
  });

  test('dealing stores the seats in order with the chosen roles and shows no role', async () => {
    seatNames({ count: 7 });
    const { user } = openApp({ path: '/setup/roles' });
    await user.click(getSwitch(/^Lady of the Lake/));

    skipGuard();
    await user.click(getButton('Deal roles'));

    const cover = await screen.findByRole('heading', { name: /^Pass the phone to An/ });
    const { game } = useGameStore.getState();
    expect(game?.phase).toBe(Phases.REVEAL);
    expect(
      game?.players.map((player) => {
        return player.name;
      }),
    ).toEqual(NAMES.slice(0, 7));
    expect(getDealt()?.map(String).toSorted()).toEqual(
      [
        Roles.MERLIN,
        Roles.PERCIVAL,
        Roles.SERVANT,
        Roles.SERVANT,
        Roles.ASSASSIN,
        Roles.MORGANA,
        Roles.MORDRED,
      ].toSorted(),
    );
    expect(game?.lady).not.toBeNull();
    expect(cover.closest('main')?.textContent).not.toMatch(
      /Merlin|Percival|Servant|Assassin|Morgana|Mordred|Oberon|Minion|Evil|Good/,
    );
  });

  test('a saved game is replaced only after the confirm', async () => {
    seatNames({ count: 5 });
    useGameStore.getState().start({
      seats: useSetupStore.getState().seats,
      optionalRoles: [],
      hasLady: false,
    });
    const saved = useGameStore.getState().game;
    const { user } = openApp({ path: '/setup/roles' });

    skipGuard();
    await user.click(getButton('Deal roles'));
    expect(screen.getByRole('alertdialog')).toBeDefined();
    await user.click(getButton('Not now'));
    expect(useGameStore.getState().game).toBe(saved);

    skipGuard();
    await user.click(getButton('Deal roles'));
    const result2 = await screen.findByRole('button', { name: 'Start a new one' });
    skipGuard();
    await user.click(result2);

    expect(useGameStore.getState().game).not.toBe(saved);
  });
});
