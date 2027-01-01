import { LocalStorageKeys, OptionalRoles } from '@/constants';
import { useSetupStore } from '@/stores';
import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'bun:test';
import { getButton, getNameValues, openApp, resetApp, seatNames } from '../helpers/app';

beforeEach(async () => {
  await resetApp();
  localStorage.clear();
});

let reloads = 0;

/** A new instance of the store module, as a reload of the page makes it. */
const reload = async (): Promise<typeof useSetupStore> => {
  reloads += 1;
  const path = `@/stores/setup.store?reload=${reloads}`;
  const fresh: { useSetupStore: typeof useSetupStore } = await import(path);

  return fresh.useSetupStore;
};

const getDraft = (store: typeof useSetupStore) => {
  const { seats, customRoles, hasLady } = store.getState();

  return {
    names: seats.map((seat) => {
      return seat.name;
    }),
    customRoles,
    hasLady,
  };
};

const FRESH = { names: ['', '', '', '', ''], customRoles: null, hasLady: false };

const write = (value: string) => {
  localStorage.setItem(LocalStorageKeys.SETUP, value);
};

const stored = (state: object) => {
  return JSON.stringify({ state, version: 0 });
};

describe('the draft after a reload', () => {
  test('names, order, count, roles and the Lady are as before; Undo is gone', async () => {
    seatNames({ count: 7 });
    const { seats, moveSeat, removeSeat, setRoles, toggleLady } = useSetupStore.getState();
    moveSeat({ id: seats[6].id, index: 0 });
    removeSeat({ id: seats[0].id });
    setRoles({ roles: [OptionalRoles.OBERON] });
    toggleLady();

    const store = await reload();

    expect(getDraft(store)).toEqual({
      // Hà moved to the front, then An removed.
      names: ['Hà', 'Bình', 'Chi', 'Dũng', 'Em', 'Giang'],
      customRoles: [OptionalRoles.OBERON],
      hasLady: true,
    });
    expect(store.getState().removed).toBeNull();
  });

  test('every seat id is unique after adding to a restored draft', async () => {
    write(
      stored({ names: ['An', 'Bình', 'Chi', 'Dũng', 'Em'], customRoles: null, hasLady: false }),
    );

    const store = await reload();
    store.getState().addSeat();
    store.getState().addSeat();
    const ids = store.getState().seats.map((seat) => {
      return seat.id;
    });

    expect(ids).toHaveLength(7);
    expect(new Set(ids).size).toBe(7);
  });

  const names = ['An', 'Bình', 'Chi', 'Dũng', 'Em'];
  const valid = { names, customRoles: null, hasLady: false };

  test.each([
    ['not JSON', '{oops'],
    ['null', 'null'],
    ['no state', '{"version":0}'],
    ['names that are no list', stored({ ...valid, names: 'An' })],
    ['a name that is no text', stored({ ...valid, names: [...names.slice(1), 3] })],
    ['4 seats', stored({ ...valid, names: names.slice(1) })],
    ['11 seats', stored({ ...valid, names: Array.from({ length: 11 }, String) })],
    ['an unknown role', stored({ ...valid, customRoles: ['WIZARD'] })],
    ['a dealt role', stored({ ...valid, customRoles: ['ASSASSIN'] })],
    ['no Lady flag', stored({ names, customRoles: null })],
  ])('starts fresh from %s', async (_case, value) => {
    write(value);

    const store = await reload();

    expect(getDraft(store)).toEqual(FRESH);
  });

  test('a blocked or full localStorage leaves the draft in memory', async () => {
    const real = { get: Storage.prototype.getItem, set: Storage.prototype.setItem };

    const refuse = () => {
      throw new Error('blocked');
    };

    Storage.prototype.getItem = refuse;
    Storage.prototype.setItem = refuse;

    try {
      const store = await reload();
      const id = store.getState().addSeat();
      store.getState().renameSeat({ id, name: 'Khoa' });

      expect(getDraft(store).names).toEqual(['', '', '', '', '', 'Khoa']);
    } finally {
      Storage.prototype.getItem = real.get;
      Storage.prototype.setItem = real.set;
    }
  });

  test('the names screen shows them, takes no focus and reports only wrong values', async () => {
    write(stored({ ...valid, names: ['An', '', 'An', 'Dũng', 'Em'] }));
    await useSetupStore.persist.rehydrate();

    openApp({ path: '/setup' });

    expect(getNameValues()).toEqual(['An', '', 'An', 'Dũng', 'Em']);
    expect(document.activeElement).not.toBeInstanceOf(HTMLInputElement);
    expect(screen.queryByText('Name missing')).toBeNull();
    expect(screen.getByText('Name already used')).toBeDefined();
    expect(getButton('Choose roles').disabled).toBe(true);
  });

  test('the roles screen stays, with the same switches', async () => {
    write(stored({ ...valid, hasLady: true }));
    await useSetupStore.persist.rehydrate();

    openApp({ path: '/setup/roles' });

    expect(window.location.pathname).toBe('/setup/roles');
    expect(screen.getByRole('switch', { name: /Lady/ }).getAttribute('aria-checked')).toBe('true');
  });
});
