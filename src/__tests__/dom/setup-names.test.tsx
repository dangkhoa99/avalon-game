import { i18n } from '@/i18n';
import { useSetupStore } from '@/stores';
import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'bun:test';
import {
  getButton,
  getName,
  getNameValues,
  NAMES,
  openApp,
  resetApp,
  seatNames,
  skipGuard,
} from '../helpers/app';

beforeEach(resetApp);

describe('names', () => {
  test('an untouched form says nothing and cannot go on', () => {
    openApp({ path: '/setup' });

    expect(screen.queryByText('Name missing')).toBeNull();
    expect(getButton('Choose roles').disabled).toBe(true);
  });

  test('an empty name is reported once its field was left', async () => {
    const { user } = openApp({ path: '/setup' });

    await user.type(getName(2), 'a');
    await user.clear(getName(2));
    expect(screen.queryByText('Name missing')).toBeNull();
    await user.tab();

    expect(screen.getByText('Name missing')).toBeDefined();
    expect(getName(2).getAttribute('aria-invalid')).toBe('true');
    expect(getButton('Choose roles').disabled).toBe(true);
  });

  test('a duplicate is reported on the later player only', async () => {
    seatNames({ count: 5 });
    const { user } = openApp({ path: '/setup' });

    await user.clear(getName(4));
    await user.type(getName(4), 'an');

    expect(getName(4).getAttribute('aria-invalid')).toBe('true');
    expect(getName(1).getAttribute('aria-invalid')).toBeNull();
    expect(screen.getByText('Name already used')).toBeDefined();
    expect(getButton('Choose roles').disabled).toBe(true);
  });

  test('a name over 14 characters stays as typed and blocks the next step', async () => {
    seatNames({ count: 5 });
    const { user } = openApp({ path: '/setup' });

    await user.clear(getName(1));
    await user.type(getName(1), 'Nguyễn Hoàng Bảo');

    expect(getName(1).value).toBe('Nguyễn Hoàng Bảo');
    expect(screen.getByText('14 characters at most')).toBeDefined();
    expect(screen.getByText('16/14')).toBeDefined();
    expect(getButton('Choose roles').disabled).toBe(true);
  });

  test('five players cannot lose one more', () => {
    seatNames({ count: 5 });
    openApp({ path: '/setup' });

    expect(getButton('Remove An').disabled).toBe(true);
    expect(screen.getByText('5/10 players, 5 at least')).toBeDefined();
  });

  test('ten players cannot gain one more', async () => {
    seatNames({ count: 9 });
    const { user } = openApp({ path: '/setup' });

    await user.click(getButton('Add a player'));

    expect(screen.getAllByRole('textbox')).toHaveLength(10);
    expect(screen.getByText('All 10 players')).toBeDefined();
    expect(getButton('Add a player').className).toContain('invisible');
    await user.click(getButton('Add a player'));
    expect(screen.getAllByRole('textbox')).toHaveLength(10);
  });

  test('a tap on Add opens no keyboard, unless a name is being typed', async () => {
    seatNames({ count: 5 });
    openApp({ path: '/setup' });

    skipGuard();

    const tapAdd = () => {
      fireEvent.pointerDown(getButton('Add a player'));
      fireEvent.click(getButton('Add a player'), { detail: 1 });
    };

    tapAdd();
    expect(document.activeElement).toBe(document.body);

    getName(1).focus();
    tapAdd();
    expect(document.activeElement).toBe(getName(7));
  });

  test('a removed player comes back to the same seat', async () => {
    seatNames({ count: 7 });
    const { user } = openApp({ path: '/setup' });

    await user.click(getButton('Remove Chi'));
    expect(getNameValues()).toEqual(['An', 'Bình', 'Dũng', 'Em', 'Giang', 'Hà']);

    await user.click(getButton('Undo removing Chi'));

    expect(getNameValues()).toEqual(NAMES.slice(0, 7));
    expect(screen.queryByRole('button', { name: /Undo/ })).toBeNull();
  });

  test('the next edit drops the undo', async () => {
    seatNames({ count: 7 });
    const { user } = openApp({ path: '/setup' });

    await user.click(getButton('Remove Chi'));
    await user.type(getName(1), 'h');

    expect(screen.queryByRole('button', { name: /Undo/ })).toBeNull();
  });

  test('Tab goes from name to name, then to undo, add and the next step', async () => {
    seatNames({ count: 7 });
    const { user } = openApp({ path: '/setup' });
    await user.click(getButton('Remove Hà'));
    getName(1).focus();

    for (let seat = 2; seat <= 6; seat += 1) {
      await user.tab();
      expect(document.activeElement).toBe(getName(seat));
    }

    await user.tab();
    expect(document.activeElement).toBe(getButton('Undo removing Hà'));
    await user.tab();
    expect(document.activeElement).toBe(getButton('Add a player'));
    await user.tab();
    expect(document.activeElement).toBe(getButton('Choose roles'));
  });

  test('Backspace in an empty name removes that player and goes to the one before', async () => {
    seatNames({ count: 6 });
    const { user } = openApp({ path: '/setup' });

    await user.clear(getName(3));
    await user.keyboard('{Backspace}');

    expect(getNameValues()).toEqual(['An', 'Bình', 'Dũng', 'Em', 'Giang']);
    expect(document.activeElement).toBe(getName(2));
  });

  test('Backspace in an empty name removes nobody at five players', async () => {
    seatNames({ count: 5 });
    const { user } = openApp({ path: '/setup' });

    await user.clear(getName(3));
    await user.keyboard('{Backspace}');

    expect(getNameValues()).toEqual(['An', 'Bình', '', 'Dũng', 'Em']);
    expect(document.activeElement).toBe(getName(3));
  });

  test('the seat tab says why the next step is off', async () => {
    seatNames({ count: 6 });
    const { user } = openApp({ path: '/setup' });
    await user.clear(getName(2));
    await user.click(getButton('Seats'));

    expect(screen.getByText('A name needs fixing')).toBeDefined();
    expect(screen.queryByText('6/10 players')).toBeNull();
    await user.click(getButton('Names'));
    await user.type(getName(2), 'Bo');
    await user.click(getButton('Seats'));
    expect(screen.getByText('6/10 players')).toBeDefined();
  });

  test('an untouched empty name counts in the seat tab', async () => {
    const { user } = openApp({ path: '/setup' });

    await user.click(getButton('Seats'));

    expect(screen.getByText('A name needs fixing')).toBeDefined();
  });

  test('the arrows of the seat mode change the order around the table', async () => {
    seatNames({ count: 5 });
    const { user } = openApp({ path: '/setup' });
    await user.click(getButton('Seats'));

    expect(getButton('Move An up').disabled).toBe(true);
    await user.click(getButton('Move Chi up'));
    await user.click(getButton('Move Dũng down'));

    const order = useSetupStore.getState().seats.map((seat) => {
      return seat.name;
    });
    expect(order).toEqual(['An', 'Chi', 'Bình', 'Em', 'Dũng']);
  });
});

describe('entering with no names', () => {
  const focused = () => {
    return document.activeElement;
  };

  test('the first name takes the focus', () => {
    openApp({ path: '/setup' });

    expect(focused()).toBe(getName(1));
  });

  test('names already there take no focus', () => {
    seatNames({ count: 5 });
    openApp({ path: '/setup' });

    expect(focused()).toBe(document.body);
  });

  test('switching tabs does not focus again', async () => {
    const { user } = openApp({ path: '/setup' });
    await user.click(getButton('Seats'));

    await user.click(getButton('Names'));

    expect(focused()).not.toBe(getName(1));
  });

  test.each(['Seats', 'Add a player'])(
    'leaving the untouched first field for "%s" is no error',
    async (name) => {
      const { user } = openApp({ path: '/setup' });

      await user.click(getName(2));
      await user.click(getButton(name));

      // Only the first: the second was tapped by the player, and today's rules hold for it.
      const [first] = useSetupStore.getState().seats;
      expect(first.isTouched).toBe(false);
    },
  );

  test('the error still comes after typing and clearing', async () => {
    const { user } = openApp({ path: '/setup' });

    await user.keyboard('a');
    await user.clear(getName(1));
    await user.tab();

    expect(getName(1).getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByText('Name missing')).toBeDefined();
  });

  test.each([
    ['en', 'Enter name'],
    ['vi', 'Nhập tên'],
  ])('%s: an empty row says what it is for', async (language, text) => {
    await i18n.changeLanguage(language);
    openApp({ path: '/setup' });

    expect(screen.getAllByPlaceholderText(text)).toHaveLength(5);
  });
});
