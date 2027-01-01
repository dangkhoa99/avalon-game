import { QuestCards } from '@/constants';
import { fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, jest, test } from 'bun:test';
import { resetApp } from '../helpers/app';
import { GamePlay } from '../helpers/game-play';
import { FINGER, getGame, openGame, press, readPage, SECRET_WORDS, wait } from '../helpers/play';
import { States } from '../helpers/states';

beforeEach(async () => {
  await resetApp();
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

const holdButton = () => {
  return screen.getByRole('button', { name: /^(Hold\s+to see|Lift\s+to hide)$/ });
};

/** What a person can do with the other hand while one thing is held. */
const INTERRUPTIONS = [
  [
    'the right button is pressed',
    () => {
      fireEvent.mouseDown(document.body, { button: 2 });
    },
  ],
  [
    'the middle button is pressed',
    () => {
      fireEvent.mouseDown(document.body, { button: 1 });
    },
  ],
  [
    'Tab is pressed',
    () => {
      fireEvent.keyDown(document.body, { key: 'Tab' });
    },
  ],
] as const;

describe('a held secret', () => {
  test.each(INTERRUPTIONS)('is covered at once when %s', (_name, interrupt) => {
    openGame({ state: GamePlay.create({ count: 5 }) });
    fireEvent.pointerDown(holdButton(), FINGER);
    expect(readPage()).toMatch(SECRET_WORDS);

    interrupt();

    expect(readPage()).not.toMatch(SECRET_WORDS);
    fireEvent.pointerDown(holdButton(), FINGER);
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

  test.each(INTERRUPTIONS)('plays nothing when %s', (_name, interrupt) => {
    const card = start();
    fireEvent.pointerDown(card, FINGER);
    wait(200);

    interrupt();
    wait(600);

    expect(played()).toEqual([]);
    fireEvent.pointerDown(card, FINGER);
    wait(600);
    expect(played()).toEqual([QuestCards.SUCCESS]);
  });

  test('Tab also ends a hold by a key', () => {
    const card = start();
    fireEvent.keyDown(card, { key: ' ' });

    fireEvent.keyDown(card, { key: 'Tab' });
    wait(600);

    expect(played()).toEqual([]);
  });

  test('the left button elsewhere, as a second finger sends it, ends nothing', () => {
    const card = start();
    fireEvent.pointerDown(card, FINGER);

    fireEvent.mouseDown(screen.getByRole('button', { name: 'Fail' }), { button: 0 });
    wait(600);

    expect(played()).toEqual([QuestCards.SUCCESS]);
  });

  test('nothing listens on the page once the hold is over', () => {
    const card = start();
    const added = new Map<EventListenerOrEventListenerObject, string>();
    const add = document.addEventListener;
    const remove = document.removeEventListener;

    document.addEventListener = (
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | AddEventListenerOptions,
    ) => {
      added.set(listener, type);
      add.call(document, type, listener, options);
    };

    document.removeEventListener = (
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | EventListenerOptions,
    ) => {
      added.delete(listener);
      remove.call(document, type, listener, options);
    };

    fireEvent.pointerDown(card, FINGER);
    const whileHeld = [...added.values()];
    fireEvent.pointerUp(card, FINGER);
    document.addEventListener = add;
    document.removeEventListener = remove;

    expect(whileHeld.toSorted()).toEqual(['keydown', 'mousedown']);
    expect(added.size).toBe(0);
  });
});
