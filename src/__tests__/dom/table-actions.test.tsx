import { Phases, Sides, type TPhase } from '@/constants';
import { type TGameState } from '@/game';
import { useGameStore, useSetupStore } from '@/stores';
import { act, cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, jest, test } from 'bun:test';
import { openApp, resetApp, skipGuard } from '../helpers/app';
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

const seat = (index: number) => {
  return screen.getByRole('button', { name: new RegExp(`^Player ${index}\\b`) });
};

const holdButton = () => {
  return screen.getByRole('button', { name: /^(Hold\s+to see|Lift\s+to hide)$/ });
};

const browserBack = async () => {
  jest.useRealTimers();
  await act(async () => {
    window.history.back();
    await new Promise((resolve) => {
      setTimeout(resolve, 400);
    });
  });
};

describe('history', () => {
  test('says who led, went, voted and looked, and nothing secret', () => {
    let state = States.inTeam({ hasLady: true });
    state = GamePlay.vote({ state: GamePlay.propose({ state }), approvals: 3 });
    state = GamePlay.playQuests({ state, fails: [0, 1] });
    state = States.passLady({ state });
    openGame({ state });

    const name = (playerId: string) => {
      return state.players.find((player) => {
        return player.id === playerId;
      })?.name;
    };

    const [rejected] = state.quests[0].proposals;
    const [use] = state.lady?.uses ?? [];

    press('History');
    wait(500);

    const page = readPage();
    expect(page).toContain('Quest 1, succeeded, 0 Fail cards');
    expect(page).toContain('Quest 2, failed, 1 Fail card');
    expect(page).not.toContain('1 Fail cards');
    expect(page).toContain('Quest 3, in progress');
    expect(page).toContain(`Team 1, led by ${name(rejected.leaderId)}`);
    expect(page).toContain(`Team: ${rejected.team.map(name).join(', ')}`);
    expect(page).toContain('Rejected 3-4');
    expect(page).toContain(
      `Against: ${state.players
        .slice(3)
        .map((player) => {
          return player.name;
        })
        .join(', ')}`,
    );
    expect(page).toContain('Approved 7-0');
    expect(page).toContain(`Lady: ${name(use.holderId)} saw the side of ${name(use.targetId)}`);
    expect(page).not.toMatch(
      /Merlin|Percival|Servant|Assassin|Morgana|Mordred|Oberon|Minion|Evil|Good/,
    );
    press('Back');
    wait(500);
    expect(screen.getByRole('heading', { name: 'Pick 3 players' })).toBeDefined();
  });

  test('a finished game calls no quest unfinished in progress', () => {
    const won = GamePlay.playQuests({ state: States.inTeam({ count: 5 }), fails: [0] });
    let state = won;

    for (let round = 0; round < 5; round += 1) {
      state = GamePlay.vote({ state: GamePlay.propose({ state }), approvals: 0 });
    }

    openGame({ state });
    press('History');
    wait(500);

    expect(screen.getByRole('heading', { level: 2, name: 'Quest 2' }).textContent).toBe('Quest 2');
    expect(screen.getByRole('heading', { level: 2, name: /^Quest 1/ }).textContent).toBe(
      'Quest 1, succeeded, 0 Fail cards',
    );
    expect(readPage()).not.toContain('in progress');
  });

  test('is empty before the first vote', () => {
    openGame({ state: States.inTeam() });

    press('History');
    wait(500);

    expect(screen.getByText('No team has been voted on yet.')).toBeDefined();
  });
});

describe('review role', () => {
  test('goes through the cover of that player and keeps the picked team', () => {
    openGame({ state: States.inTeam({ count: 5 }) });
    fireEvent.click(seat(0));
    press('My role');
    wait(500);
    fireEvent.click(seat(3));
    wait(500);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Player 3');
    expect(readPage()).not.toMatch(SECRET_WORDS);

    fireEvent.pointerDown(holdButton(), FINGER);
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    fireEvent.pointerUp(holdButton(), FINGER);
    press('Continue');
    wait(500);
    press('Back to the team');
    wait(500);

    expect(seat(0).getAttribute('aria-pressed')).toBe('true');
  });
});

describe('leaving the game', () => {
  test('asks first, and the game is still there afterwards', () => {
    openGame({ state: States.inTeam() });

    press('Leave the game');
    press('Stay');
    wait(500);
    expect(screen.getByRole('heading', { name: 'Pick 2 players' })).toBeDefined();
    press('Leave the game');
    press('Go home');
    wait(500);

    expect(screen.getByRole('button', { name: /Continue/ })).toBeDefined();
    expect(getGame().phase).toBe(Phases.TEAM);
  });
});

describe('pass-around', () => {
  test('a hold never carries over to the next name, without any blur', () => {
    openGame({ state: GamePlay.create({ count: 5 }) });
    fireEvent.pointerDown(holdButton(), FINGER);
    wait(500);

    press('Pass to Player 1');

    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Player 1');
    expect(readPage()).not.toMatch(SECRET_WORDS);
  });
});

const PHASES: [TPhase, () => TGameState, RegExp][] = [
  [
    Phases.REVEAL,
    () => {
      return GamePlay.create({ count: 5 });
    },
    /^Pass the phone to/,
  ],
  [
    Phases.TEAM,
    () => {
      return States.inTeam();
    },
    /^Pick 2 players$/,
  ],
  [
    Phases.VOTE,
    () => {
      return GamePlay.propose({ state: States.inTeam() });
    },
    /^Who rejects\?$/,
  ],
  [
    Phases.QUEST,
    () => {
      return GamePlay.startQuest({ state: States.inTeam(), fails: 0 });
    },
    /^Pass the phone to/,
  ],
  [
    Phases.QUEST_RESULT,
    () => {
      return States.inResult({ fails: [0] });
    },
    /^Put the phone on the table$/,
  ],
  [
    Phases.LADY,
    () => {
      return States.inLady();
    },
    /^Lady of the Lake$/,
  ],
  [
    Phases.LADY_RESULT,
    () => {
      return States.inLadyResult({ side: Sides.EVIL });
    },
    /^Pass the phone to/,
  ],
  [
    Phases.ASSASSINATION,
    () => {
      return States.inAssassination();
    },
    /^Assassination$/,
  ],
  [
    Phases.FINISHED,
    () => {
      return States.inThreeFails();
    },
    /^Evil wins$/,
  ],
];

describe('reload and back', () => {
  test.each(PHASES)('%s opens on its screen, and again after a reload', (phase, build, title) => {
    const state = build();
    expect(state.phase).toBe(phase);
    openGame({ state });
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeDefined();

    cleanup();
    openGame({ state: getGame() });

    expect(screen.getByRole('heading', { level: 1, name: title })).toBeDefined();
  });

  test.each(PHASES)('back from %s leads home', async (_phase, build, title) => {
    useGameStore.setState({ game: build() });
    window.history.replaceState(null, '', '/play');
    openApp({ path: '/play' });
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeDefined();

    await browserBack();

    expect(window.location.pathname).toBe('/');
    expect(screen.getByRole('button', { name: 'New game' })).toBeDefined();
  });

  test('back after dealing lands on home, not on the names', async () => {
    jest.useRealTimers();
    const names = ['An', 'Bình', 'Chi', 'Dũng', 'Em'];
    useSetupStore.setState({
      seats: names.map((name) => {
        return { id: name, name, isTouched: true };
      }),
    });
    const { user } = openApp({ path: '/' });
    await user.click(screen.getByRole('button', { name: 'New game' }));
    const result = await screen.findByRole('button', { name: 'Choose roles' });
    await user.click(result);
    const result2 = await screen.findByRole('button', { name: 'Deal roles' });
    skipGuard();
    await user.click(result2);
    await screen.findByRole('heading', { name: /^Pass the phone to An/ });

    await browserBack();

    expect(window.location.pathname).toBe('/');
    expect(screen.getByRole('button', { name: /Continue/ })).toBeDefined();
  });
});
