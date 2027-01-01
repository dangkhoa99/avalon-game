import { waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'bun:test';
import { getButton, getName, openApp, resetApp, seatNames, skipGuard } from '../helpers/app';

beforeEach(resetApp);

/** iOS opens the keyboard only for a focus made inside the tap itself. */
describe('New game', () => {
  test('the first name has the focus before the tap is over', async () => {
    openApp({ path: '/' });

    // The native click, outside `act`: nothing runs later on our behalf.
    skipGuard();
    getButton('New game').click();
    const focused = document.activeElement;

    expect(focused).toBe(getName(1));
    await waitFor(() => {
      expect(focused?.isConnected).toBe(true);
    });
  });

  test('with names already there no field takes the focus', () => {
    seatNames({ count: 5 });
    openApp({ path: '/' });

    skipGuard();
    getButton('New game').click();

    expect(document.activeElement).not.toBeInstanceOf(HTMLInputElement);
    expect(getName(1).value).toBe('An');
  });
});
