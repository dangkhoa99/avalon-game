import { fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'bun:test';
import {
  getButton,
  getName,
  getNameValues,
  openApp,
  resetApp,
  skipGuard,
  skipTime,
} from '../helpers/app';
import { FINGER } from '../helpers/play';

beforeEach(resetApp);

const tapAdd = () => {
  const add = getButton('Add a player');
  fireEvent.pointerDown(add, FINGER);
  fireEvent.click(add, { detail: 1 });
};

/** The second press of a double press on "New game" arrives on the names screen. */
describe('the names screen right after it came in', () => {
  test('a second tap on Add adds nobody', () => {
    openApp({ path: '/setup' });

    skipTime(400);
    tapAdd();

    expect(getNameValues()).toHaveLength(5);
  });

  test('five quick taps on Add after the wait all count', () => {
    openApp({ path: '/setup' });
    skipGuard();

    for (let press = 0; press < 5; press += 1) {
      tapAdd();
    }

    expect(getNameValues()).toHaveLength(10);
  });

  test('a second Space types nothing into the empty name', async () => {
    const { user } = openApp({ path: '/setup' });

    await user.keyboard(' ');

    expect(getName(1).value).toBe('');
  });

  test('a second Enter stays on the empty name', async () => {
    const { user } = openApp({ path: '/setup' });

    await user.keyboard('{Enter}');

    expect(document.activeElement).toBe(getName(1));
  });

  test('names typed fast keep their Enter and their spaces', async () => {
    const { user } = openApp({ path: '/setup' });

    await user.keyboard('Bảo An{Enter}Bình');

    expect(getNameValues().slice(0, 2)).toEqual(['Bảo An', 'Bình']);
  });
});
