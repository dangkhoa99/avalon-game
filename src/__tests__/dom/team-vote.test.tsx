import { Phases } from '@/constants';
import { QuestRules, type TGameState } from '@/game';
import { fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, jest, test } from 'bun:test';
import { resetApp } from '../helpers/app';
import { GamePlay } from '../helpers/game-play';
import { getGame, openGame, press, wait } from '../helpers/play';

beforeEach(async () => {
  await resetApp();
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

const COUNTDOWN = 4000;

const inTeam = (opts: { count: number; rejections?: number }): TGameState => {
  let state = GamePlay.revealAll({ state: GamePlay.create(opts) });

  for (let round = 0; round < (opts.rejections ?? 0); round += 1) {
    state = GamePlay.vote({ state: GamePlay.propose({ state }), approvals: 0 });
  }

  return state;
};

const seat = (index: number) => {
  return screen.getByRole<HTMLButtonElement>('button', {
    name: new RegExp(`^Player ${index}\\b`),
  });
};

const pick = (...indexes: number[]) => {
  for (const index of indexes) {
    fireEvent.click(seat(index));
  }
};

const count = () => {
  press('Vote');

  for (let beat = 0; beat < COUNTDOWN / 1000; beat += 1) {
    wait(1000);
  }
};

const rejected = () => {
  return QuestRules.getRejectedCount({ state: getGame() });
};

describe('team', () => {
  test('too few cannot be voted, too many is refused, a pick can be taken back', () => {
    openGame({ state: inTeam({ count: 5 }) });
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Pick 2 more' }).disabled).toBe(
      true,
    );

    pick(0, 1, 2);
    expect(seat(2).getAttribute('aria-pressed')).toBe('false');
    expect(screen.getByText('Full. Take one player off first')).toBeDefined();

    pick(1);
    expect(screen.getByRole('button', { name: 'Pick 1 more' })).toBeDefined();
    pick(3);
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Vote' }).disabled).toBe(false);
  });

  test.each([true, false])('the leader in the team (%p) is proposed as picked', (isIn) => {
    const state = inTeam({ count: 5 });
    const leader = state.leaderIndex;
    const others = [0, 1, 2, 3, 4].filter((index) => {
      return index !== leader;
    });
    const team = isIn ? [leader, others[0]] : others.slice(0, 2);
    openGame({ state });

    pick(...team);
    count();

    expect(getGame()).toMatchObject({
      phase: Phases.VOTE,
      team: team
        .toSorted((a, b) => {
          return a - b;
        })
        .map((index) => {
          return `p${index}`;
        }),
    });
  });

  test('stopping the count keeps the team and sends nothing', () => {
    openGame({ state: inTeam({ count: 5 }) });
    pick(0, 1);
    press('Vote');
    wait(1000);

    press('Stop, change the team');
    wait(COUNTDOWN);

    expect(getGame().phase).toBe(Phases.TEAM);
    expect(seat(0).getAttribute('aria-pressed')).toBe('true');
    expect(seat(1).getAttribute('aria-pressed')).toBe('true');
  });
});

describe('vote', () => {
  test('a tie rejects, and nothing is sent until the result is left', () => {
    openGame({ state: inTeam({ count: 6 }) });
    const leader = getGame().leaderIndex;
    pick(0, 1);
    count();

    pick(0, 1, 2);
    expect(screen.getByText('3-3')).toBeDefined();
    press('Confirm votes');

    expect(screen.getByRole('heading', { name: 'Team rejected' })).toBeDefined();
    expect(getGame().phase).toBe(Phases.VOTE);
    press('New team');
    expect(rejected()).toBe(1);
    expect(getGame()).toMatchObject({ phase: Phases.TEAM, leaderIndex: (leader + 1) % 6 });
  });

  test('counting again and fixing the votes cost no rejection', () => {
    openGame({ state: inTeam({ count: 5 }) });
    pick(0, 1);
    count();

    press('Count again');
    wait(1000);
    wait(1000);
    wait(1000);
    wait(1000);
    pick(0, 1, 2);
    press('Confirm votes');
    press('Fix votes');
    pick(0, 1, 2);
    press('Confirm votes');

    expect(screen.getByRole('heading', { name: 'Team approved' })).toBeDefined();
    press('Go on the quest');
    expect(getGame().phase).toBe(Phases.QUEST);
    expect(rejected()).toBe(0);
  });

  test('after four rejections the screen warns, and the fifth ends the game', () => {
    openGame({ state: inTeam({ count: 5, rejections: 4 }) });
    expect(screen.getByText('One more and Evil wins')).toBeDefined();
    pick(0, 1);
    count();
    pick(0, 1, 2);
    press('Confirm votes');

    expect(screen.getByRole('heading', { name: 'Fifth rejection' })).toBeDefined();
    press('See the result');

    expect(getGame().phase).toBe(Phases.FINISHED);
    expect(screen.getByRole('heading', { name: 'Put the phone on the table' })).toBeDefined();
  });

  test('a reload during the vote opens the marking with everyone approving', () => {
    openGame({ state: GamePlay.propose({ state: inTeam({ count: 5 }) }) });

    expect(screen.getByRole('heading', { name: 'Who rejects?' })).toBeDefined();
    expect(screen.getByText('5-0')).toBeDefined();
  });
});
