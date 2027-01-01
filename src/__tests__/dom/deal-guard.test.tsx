import { useGameStore } from '@/stores';
import { fireEvent, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'bun:test';
import { getButton, openApp, resetApp, seatNames, skipGuard } from '../helpers/app';

beforeEach(resetApp);

const enterRoles = async () => {
  seatNames({ count: 5 });
  openApp({ path: '/setup' });
  skipGuard();
  getButton('Choose roles').click();

  return waitFor(() => {
    return getButton('Deal roles');
  });
};

/** A double tap on "Choose roles" lands its second tap on "Deal roles". */
describe('Deal roles right after the screen came in', () => {
  test.each([
    [
      'a click',
      (button: HTMLButtonElement) => {
        button.click();
      },
    ],
    [
      'a tap',
      (button: HTMLButtonElement) => {
        fireEvent.pointerDown(button);
        fireEvent.click(button, { detail: 1 });
      },
    ],
    [
      'Enter',
      (button: HTMLButtonElement) => {
        fireEvent.keyDown(button, { key: 'Enter' });
        button.click();
      },
    ],
  ])('%s deals nothing, and works once the guard is over', async (_name, use) => {
    const deal = await enterRoles();

    use(deal);

    expect(useGameStore.getState().game).toBeNull();
    expect(window.location.pathname).toBe('/setup/roles');
    expect(deal.disabled).toBe(false);

    skipGuard();
    use(deal);

    await waitFor(() => {
      expect(window.location.pathname).toBe('/play');
    });
    expect(useGameStore.getState().game).not.toBeNull();
  });

  test('a press that began too early stays ignored, however late it is let go', async () => {
    const deal = await enterRoles();

    fireEvent.pointerDown(deal);
    skipGuard();
    skipGuard();
    fireEvent.click(deal, { detail: 1 });

    expect(useGameStore.getState().game).toBeNull();
  });
});
