import { LocalStorageKeys, ThemeSettings } from '@/constants';
import { useGameStore } from '@/stores';
import { act, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'bun:test';
import { getButton, openApp, resetApp, seatNames } from '../helpers/app';
import { database } from '../helpers/setup-dom';

beforeEach(resetApp);

describe('home screen', () => {
  test('the theme button switches the page to light and remembers it', async () => {
    const { user } = openApp({ path: '/' });
    expect(document.documentElement.classList.contains(ThemeSettings.DARK_CLASS)).toBe(true);

    await user.click(getButton('Switch to the light theme'));

    expect(document.documentElement.classList.contains(ThemeSettings.DARK_CLASS)).toBe(false);
    expect(getButton('Switch to the dark theme')).toBeDefined();
    expect(localStorage.getItem(LocalStorageKeys.SETTINGS)).toContain('"theme":"light"');
  });

  test('choosing Vietnamese translates the page and remembers it', async () => {
    const { user } = openApp({ path: '/' });

    await user.click(getButton('Tiếng Việt'));

    await screen.findByRole('button', { name: 'Ván mới' });
    expect(document.documentElement.lang).toBe('vi');
    expect(localStorage.getItem(LocalStorageKeys.LANGUAGE)).toBe('vi');
  });

  test('offers to continue only when a game is saved', async () => {
    seatNames({ count: 5 });
    const { user } = openApp({ path: '/' });
    expect(screen.queryByRole('button', { name: /Continue/ })).toBeNull();

    act(() => {
      useGameStore.getState().start({
        seats: [
          { id: 'a', name: 'An' },
          { id: 'b', name: 'Bình' },
          { id: 'c', name: 'Chi' },
          { id: 'd', name: 'Dũng' },
          { id: 'e', name: 'Em' },
        ],
        optionalRoles: [],
        hasLady: false,
      });
    });

    const result = await screen.findByRole('button', { name: /Continue.*5 players, quest 1/ });
    await user.click(result);

    await screen.findByRole('heading', { name: 'Put the phone on the table' });
  });

  test('nothing shows until the saved game was read, then it can be continued', async () => {
    useGameStore.getState().start({
      seats: ['An', 'Bình', 'Chi', 'Dũng', 'Em'].map((name) => {
        return { id: name, name };
      }),
      optionalRoles: [],
      hasLady: false,
    });
    await waitFor(() => {
      expect(database.size).toBe(1);
    });
    const saved = new Map(database);
    useGameStore.setState({ game: null, isHydrated: false });
    openApp({ path: '/' });
    expect(screen.queryByRole('button')).toBeNull();

    database.clear();
    saved.forEach((value, key) => {
      database.set(key, value);
    });
    await act(async () => {
      await useGameStore.persist.rehydrate();
    });

    await screen.findByRole('button', { name: /Continue/ });
  });
});
