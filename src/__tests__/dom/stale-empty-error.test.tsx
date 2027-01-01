import { useSetupStore } from '@/stores';
import { act, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'bun:test';
import { getButton, getName, openApp, resetApp, seatNames } from '../helpers/app';

beforeEach(resetApp);

const EMPTY = 'Name missing';

const LONG = 'Nguyễn Hoàng Bảo Ngọc';

/** One empty, one duplicate and one too long name, all three left by the player. */
const seatFaults = () => {
  seatNames({ count: 5 });
  const names = ['', 'Bình', 'Bình', LONG, 'Em'];
  useSetupStore.setState({
    seats: useSetupStore.getState().seats.map((seat, index) => {
      return { ...seat, name: names[index], isTouched: index > 0 };
    }),
  });
};

const leaveName = (n: number) => {
  act(() => {
    getName(n).focus();
    getName(n).blur();
  });
};

const countEmpty = () => {
  return screen.queryAllByText(EMPTY).length;
};

const countInvalid = () => {
  return screen.getAllByRole('textbox').filter((input) => {
    return input.getAttribute('aria-invalid') === 'true';
  }).length;
};

describe('a later visit of the names', () => {
  test('forgets the empty name, keeps the wrong ones, and reports it once left again', async () => {
    seatFaults();
    const { user } = openApp({ path: '/' });
    await user.click(getButton('New game'));
    leaveName(1);
    expect(countEmpty()).toBe(1);

    await user.click(getButton('Back'));
    await waitFor(() => {
      expect(screen.queryByRole('textbox')).toBeNull();
    });
    await user.click(getButton('New game'));

    expect(countEmpty()).toBe(0);
    // The second "Bình" and the long name.
    expect(countInvalid()).toBe(2);
    expect(getButton('Choose roles').disabled).toBe(true);

    leaveName(1);

    expect(countEmpty()).toBe(1);
  });

  test('switching the tabs within one visit forgets nothing', async () => {
    seatFaults();
    const { user } = openApp({ path: '/setup' });
    leaveName(1);
    expect(countEmpty()).toBe(1);

    await user.click(screen.getByRole('button', { name: 'Seats' }));
    await user.click(screen.getByRole('button', { name: 'Names' }));

    await waitFor(() => {
      expect(countEmpty()).toBe(1);
    });
  });
});
