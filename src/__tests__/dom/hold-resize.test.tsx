import { Phases, QuestCards, Sides } from '@/constants';
import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, jest, test } from 'bun:test';
import { resetApp } from '../helpers/app';
import { GamePlay } from '../helpers/game-play';
import { FINGER, getGame, openGame, press, readPage, SECRET_WORDS, wait } from '../helpers/play';
import { States } from '../helpers/states';

/** happy-dom has no layout: every box has the size of the screen below, which a test changes. */
const size = { width: 360, height: 640 };

const observers = new Set<() => void>();

class FakeResizeObserver {
  private readonly notify: () => void;

  constructor(callback: ResizeObserverCallback) {
    this.notify = () => {
      callback([], this);
    };
  }

  observe(): void {
    observers.add(this.notify);
  }

  unobserve(): void {}

  disconnect(): void {
    observers.delete(this.notify);
  }
}

const realObserver = window.ResizeObserver;

const realRect = Element.prototype.getBoundingClientRect;

const resize = (opts: { width: number; height: number }) => {
  Object.assign(size, opts);
  act(() => {
    for (const notify of observers) {
      notify();
    }
  });
};

beforeEach(async () => {
  await resetApp();
  jest.useFakeTimers();
  Object.assign(size, { width: 360, height: 640 });
  observers.clear();
  window.ResizeObserver = FakeResizeObserver;

  Element.prototype.getBoundingClientRect = () => {
    return new DOMRect(0, 0, size.width, size.height);
  };
});

afterEach(() => {
  jest.useRealTimers();
  window.ResizeObserver = realObserver;
  Element.prototype.getBoundingClientRect = realRect;
});

const holdButton = () => {
  return screen.getByRole('button', { name: /^(Hold\s+to see|Lift\s+to hide)$/ });
};

const SECRETS = [
  [
    'a role',
    () => {
      return GamePlay.create({ count: 5 });
    },
  ],
  [
    'the side the Lady sees',
    () => {
      return States.inLadyResult({ side: Sides.EVIL });
    },
  ],
] as const;

describe('a held secret and the screen size', () => {
  test.each(SECRETS)('%s is covered at once by a new size', (_name, build) => {
    openGame({ state: build() });
    fireEvent.pointerDown(holdButton(), FINGER);
    expect(readPage()).toMatch(SECRET_WORDS);

    // Nothing reported the starting size: it was read when the hold began.
    resize({ width: 640, height: 360 });

    expect(readPage()).not.toMatch(SECRET_WORDS);
  });

  test('a report of the same size covers nothing', () => {
    openGame({ state: GamePlay.create({ count: 5 }) });
    fireEvent.pointerDown(holdButton(), FINGER);

    resize({ width: 360, height: 640 });

    expect(readPage()).toMatch(SECRET_WORDS);
  });

  test('holding on through the resize does not open it again', () => {
    openGame({ state: GamePlay.create({ count: 5 }) });
    fireEvent.keyDown(holdButton(), { key: ' ' });
    resize({ width: 640, height: 360 });

    fireEvent.keyDown(holdButton(), { key: ' ', repeat: true });
    fireEvent.pointerMove(holdButton(), FINGER);
    resize({ width: 360, height: 640 });

    expect(readPage()).not.toMatch(SECRET_WORDS);
    fireEvent.keyUp(holdButton(), { key: ' ' });
    fireEvent.keyDown(holdButton(), { key: ' ' });
    expect(readPage()).toMatch(SECRET_WORDS);
  });
});

describe('a held quest card', () => {
  const start = () => {
    openGame({ state: GamePlay.startQuest({ state: States.inTeam({ count: 5 }), fails: 0 }) });
    press('Open cards');

    return screen.getByRole('button', { name: 'Success' });
  };

  const played = () => {
    return Object.values(getGame().quests[0].cards);
  };

  test.each([
    [
      'the screen changes size',
      () => {
        return resize({ width: 640, height: 360 });
      },
    ],
    [
      'the window loses focus',
      () => {
        return fireEvent.blur(window);
      },
    ],
  ])('plays nothing when %s', (_name, stop) => {
    const card = start();
    fireEvent.pointerDown(card, FINGER);

    stop();
    wait(600);

    expect(getGame().phase).toBe(Phases.QUEST);
    expect(played()).toEqual([]);
    fireEvent.pointerDown(card, FINGER);
    wait(600);
    expect(played()).toEqual([QuestCards.SUCCESS]);
  });

  test('Space and Enter never scroll the page, also while they repeat', () => {
    const card = start();

    for (const key of [' ', 'Enter']) {
      expect(fireEvent.keyDown(card, { key })).toBe(false);
      expect(fireEvent.keyDown(card, { key, repeat: true })).toBe(false);
      fireEvent.keyUp(card, { key });
    }
  });
});

describe('the hold button', () => {
  test('never scrolls the page and answers the left button only', () => {
    openGame({ state: GamePlay.create({ count: 5 }) });

    expect(fireEvent.keyDown(holdButton(), { key: 'Enter', repeat: true })).toBe(false);
    fireEvent.pointerDown(holdButton(), { ...FINGER, button: 2 });

    expect(readPage()).not.toMatch(SECRET_WORDS);
  });
});
