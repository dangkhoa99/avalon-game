import { Phases, QuestCards, Sides } from '@/constants';
import { QuestRules, type TGameState } from '@/game';
import { useGameStore } from '@/stores';
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, jest, spyOn, test } from 'bun:test';
import { resetApp } from '../helpers/app';
import { GamePlay } from '../helpers/game-play';
import { FINGER, getGame, openGame, press, readPage, SECRET_WORDS, wait } from '../helpers/play';

beforeEach(async () => {
  await resetApp();
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

const HOLD = 500;

const onQuest = (opts: { fails: number }): TGameState => {
  const state = GamePlay.revealAll({ state: GamePlay.create({ count: 5 }) });

  return GamePlay.startQuest({ state, fails: opts.fails });
};

/** Opens the cards of the first player of the team who has the side. */
const openCards = (opts: { side: 'GOOD' | 'EVIL' }) => {
  openGame({ state: onQuest({ fails: 1 }) });
  const ids = GamePlay.getIds({ state: getGame(), side: opts.side });
  const team = QuestRules.getTeam({ state: getGame() });
  const playerId = team.find((id) => {
    return ids.includes(id);
  });

  // Play the team members before that one with Success.
  const before = team.slice(0, team.indexOf(playerId ?? ''));

  for (const id of before) {
    act(() => {
      useGameStore.getState().dispatch({
        action: { type: 'PLAY_CARD', playerId: id, card: QuestCards.SUCCESS },
      });
    });
  }

  press('Open cards');

  return playerId ?? '';
};

const card = (name: 'Success' | 'Fail') => {
  return screen.getByRole('button', { name });
};

const getCards = (): Record<string, string> => {
  return getGame().quests[0].cards;
};

describe('quest cards', () => {
  test('the cover, before and after a reload, holds no role, side or card', () => {
    openGame({ state: onQuest({ fails: 1 }) });
    expect(screen.getByText('Quest 1, player 1 of 2')).toBeDefined();
    expect(readPage()).not.toMatch(SECRET_WORDS);

    cleanup();
    openGame({ state: getGame() });

    expect(screen.getByRole('button', { name: 'Open cards' })).toBeDefined();
    expect(readPage()).not.toMatch(SECRET_WORDS);
  });

  test('after a reload in the middle, the next player who has not played is asked', () => {
    const state = onQuest({ fails: 0 });
    const [first, second] = QuestRules.getTeam({ state });
    const action = { type: 'PLAY_CARD', playerId: first, card: QuestCards.SUCCESS } as const;
    openGame({ state: GamePlay.reduce({ state, action }) });
    const name = state.players.find((player) => {
      return player.id === second;
    })?.name;

    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
      name ?? 'no such player',
    );
    expect(screen.getByText('Quest 1, player 2 of 2')).toBeDefined();
  });

  test('Good holding Fail is refused and nothing is stored', () => {
    openCards({ side: Sides.GOOD });
    const before = getCards();

    fireEvent.pointerDown(card('Fail'), FINGER);
    wait(HOLD);

    expect(screen.getByText('Good must play Success. Please hold the other card.')).toBeDefined();
    expect(getCards()).toEqual(before);
  });

  test.each(['Success', 'Fail'] as const)('Evil may play %s', (name) => {
    const playerId = openCards({ side: Sides.EVIL });

    fireEvent.pointerDown(card(name), FINGER);
    wait(HOLD);

    expect(getGame().quests[0].cards[playerId]).toBe(name.toUpperCase());
  });

  test.each([
    [
      'the finger lifts',
      () => {
        return fireEvent.pointerUp(card('Success'), FINGER);
      },
    ],
    [
      'the finger is cancelled',
      () => {
        return fireEvent.pointerCancel(card('Success'), FINGER);
      },
    ],
    [
      'capture is lost',
      () => {
        return fireEvent.lostPointerCapture(card('Success'), FINGER);
      },
    ],
    [
      'the finger slides off',
      () => {
        return fireEvent.pointerMove(card('Success'), { ...FINGER, clientX: 9 });
      },
    ],
    [
      'the page is hidden',
      () => {
        return fireEvent(document, new Event('visibilitychange'));
      },
    ],
    [
      'the window loses focus',
      () => {
        const focus = spyOn(document, 'hasFocus').mockReturnValue(false);
        fireEvent.blur(card('Success'));
        focus.mockRestore();
      },
    ],
  ])('a hold plays nothing when %s early', (_name, stop) => {
    openCards({ side: Sides.GOOD });
    const before = getCards();
    fireEvent.pointerDown(card('Success'), FINGER);
    wait(HOLD - 100);

    stop();
    wait(HOLD);

    expect(getCards()).toEqual(before);
    expect(screen.getByText('Nothing played yet. Hold for the full half second.')).toBeDefined();
  });

  test('a second finger, the other card and another key do not end a hold', () => {
    const playerId = openCards({ side: Sides.GOOD });
    const focus = spyOn(document, 'hasFocus').mockReturnValue(true);
    fireEvent.pointerDown(card('Success'), FINGER);

    const second = { ...FINGER, pointerId: 2 };
    fireEvent.pointerDown(card('Fail'), second);
    fireEvent.blur(card('Success'));
    fireEvent.pointerUp(card('Fail'), second);
    fireEvent.pointerUp(card('Success'), second);
    fireEvent.keyUp(card('Success'), { key: ' ' });
    wait(HOLD);

    expect(getCards()[playerId]).toBe(QuestCards.SUCCESS);
    focus.mockRestore();
  });

  test('a key hold ends on its own key or when its card loses focus', () => {
    openCards({ side: Sides.GOOD });
    const before = getCards();

    fireEvent.keyDown(card('Success'), { key: ' ' });
    fireEvent.keyUp(card('Success'), { key: ' ' });
    wait(HOLD);
    fireEvent.keyDown(card('Success'), { key: 'Enter' });
    fireEvent.blur(card('Success'));
    wait(HOLD);

    expect(getCards()).toEqual(before);
  });

  test('after a refusal the other card still plays, whatever the old card does', () => {
    const playerId = openCards({ side: Sides.GOOD });
    fireEvent.keyDown(card('Fail'), { key: ' ' });
    wait(HOLD);

    fireEvent.keyDown(card('Success'), { key: ' ' });
    fireEvent.blur(card('Fail'));
    wait(HOLD);

    expect(getCards()[playerId]).toBe(QuestCards.SUCCESS);
  });

  test('a finger left on the card does not open the cards of the next player', () => {
    openCards({ side: Sides.EVIL });
    fireEvent.pointerDown(card('Success'), FINGER);
    wait(HOLD);
    const open = screen.queryByRole('button', { name: 'Open cards' });

    if (open) {
      fireEvent.click(open, { detail: 1 });
      expect(screen.queryByRole('button', { name: 'Success' })).toBeNull();
    }
  });
});

describe('quest result', () => {
  const inResult = (opts: { count: number; earlier: number[]; fails: number }) => {
    const ready = GamePlay.revealAll({ state: GamePlay.create({ count: opts.count }) });
    const state = GamePlay.playQuests({ state: ready, fails: opts.earlier });

    return GamePlay.playQuest({ state, fails: opts.fails });
  };

  const FLIP = [500, 800, 800, 800, 500, 700];

  test('only the fail count is shown, and a card is in the page only once turned', () => {
    openGame({ state: inResult({ count: 5, earlier: [], fails: 1 }) });
    expect(screen.getByRole('heading', { name: 'Put the phone on the table' })).toBeDefined();

    press('Turn the cards');
    expect(readPage()).not.toMatch(/Success\b|Fail\b|succeeded|failed|Succeeded|Failed/);

    wait(500);
    expect(screen.getAllByText(/^(Success|Fail)$/)).toHaveLength(1);
    wait(1300);

    wait(700);
    expect(
      screen
        .getAllByRole('listitem')
        .map((row) => {
          return row.textContent;
        })
        .filter((text) => {
          return text === 'Success' || text === 'Fail';
        })
        .toSorted(),
    ).toEqual(['Fail', 'Success']);
    expect(screen.getByText('Failed')).toBeDefined();
    expect(screen.getByText('1 Fail out of 2 cards')).toBeDefined();
    expect(screen.queryByText(/Player \d/)).toBeNull();

    press('Continue');
    expect(getGame().phase).toBe(Phases.TEAM);
  });

  test('quest 4 at seven players succeeds with one Fail', () => {
    openGame({ state: inResult({ count: 7, earlier: [0, 1, 0], fails: 1 }) });
    press('Turn the cards');
    expect(screen.getByText('This quest needs 2 Fail cards to fail')).toBeDefined();

    for (const step of FLIP) {
      wait(step);
    }

    expect(screen.getByText('Succeeded')).toBeDefined();
  });

  test('a result that ends the quests leads to the table, with no role shown', () => {
    openGame({ state: inResult({ count: 5, earlier: [0, 0], fails: 0 }) });
    press('Turn the cards');

    for (const step of FLIP) {
      wait(step);
    }

    press('Continue');

    const heading = screen.getByRole('heading', { name: 'Assassination' });
    // The public result is still sliding away; only the screen that stays is read.
    expect(heading.closest('main')?.textContent).not.toMatch(/Percival|Servant|Morgana|Mordred/);
  });
});
