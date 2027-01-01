import { OptionalRoles, Phases, RoleKeys, SideKeys, type TOptionalRole } from '@/constants';
import { PlayerKnowledge, type TGameState } from '@/game';
import { i18n } from '@/i18n';
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'bun:test';
import { resetApp } from '../helpers/app';
import { GamePlay } from '../helpers/game-play';
import { FINGER, getGame, openGame, press, readPage, SECRET_WORDS } from '../helpers/play';

beforeEach(resetApp);

const holdButton = () => {
  return screen.getByRole('button', { name: /^(Hold\s+to see|Lift\s+to hide)$/ });
};

const hold = () => {
  fireEvent.pointerDown(holdButton(), FINGER);
};

const release = () => {
  fireEvent.pointerUp(holdButton(), FINGER);
};

const REASON_TAGS = {
  EVIL: 'is evil',
  MERLIN: 'Merlin',
  MERLIN_OR_MORGANA: 'Merlin?',
  FELLOW_EVIL: 'my ally',
};

const getRows = () => {
  return screen.queryAllByRole('listitem').map((row) => {
    return row.textContent;
  });
};

const getExpectedRows = (state: TGameState, viewer: string) => {
  const known = PlayerKnowledge.resolve({ players: state.players, playerId: viewer });

  return state.players
    .filter((player) => {
      return player.id !== viewer;
    })
    .map((player) => {
      const seen = known.find((other) => {
        return other.playerId === player.id;
      });

      return `${player.name}${seen ? REASON_TAGS[seen.reason] : 'unknown'}`;
    });
};

const lookAtEveryone = (opts: { count: number; optionalRoles: readonly TOptionalRole[] }) => {
  openGame({ state: GamePlay.create(opts) });
  const { players } = getGame();

  const seated = players.entries();

  for (const [index, player] of seated) {
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(player.name);
    hold();
    const own = PlayerKnowledge.resolveOwn({ players, playerId: player.id });
    expect(readPage()).toContain(i18n.t(RoleKeys.NAME[own.role]));
    expect(readPage()).toContain(i18n.t(SideKeys.SIDE_NAME[own.side]));
    expect(getRows()).toEqual(getExpectedRows(getGame(), player.id));
    release();
    expect(readPage()).not.toMatch(SECRET_WORDS);
    press(index === players.length - 1 ? 'Continue' : `Pass to ${players[index + 1].name}`);
  }
};

describe('role reveal', () => {
  test('the cover, before and after a reload, holds no role, side or card', () => {
    openGame({ state: GamePlay.create({ count: 7 }) });
    expect(readPage()).not.toMatch(SECRET_WORDS);

    hold();
    release();
    cleanup();
    openGame({ state: getGame() });

    expect(screen.getByRole('button', { name: /^Hold\s+to see$/ })).toBeDefined();
    expect(readPage()).not.toMatch(SECRET_WORDS);
  });

  test('every role sees exactly what the engine knows, and Continue leads to the table', () => {
    lookAtEveryone({
      count: 10,
      optionalRoles: OptionalRoles.values(),
    });

    expect(getGame().phase).toBe(Phases.TEAM);
    expect(screen.getByRole('heading', { name: 'Put the phone on the table' })).toBeDefined();
    press('Choose the first team');
    expect(screen.getByRole('heading', { name: 'Pick 3 players' })).toBeDefined();
  });

  test('a table without Mordred and Morgana changes what Merlin and Percival read', () => {
    openGame({ state: GamePlay.create({ count: 7, optionalRoles: ['PERCIVAL'] }) });
    const { players } = getGame();
    const lines: Record<string, string> = {
      MERLIN: 'You see all of evil. Stay hidden.',
      PERCIVAL: 'You know for sure who Merlin is. Protect him.',
    };

    const seated = players.entries();

    for (const [index, player] of seated) {
      hold();
      const line = lines[player.role];

      if (line) {
        expect(screen.getByText(line)).toBeDefined();
      }

      release();
      press(index === players.length - 1 ? 'Continue' : `Pass to ${players[index + 1].name}`);
    }
  });

  test('the next player is offered only after this one looked', () => {
    openGame({ state: GamePlay.create({ count: 5 }) });
    const next = screen.getByRole<HTMLButtonElement>('button', { name: 'Pass to Player 1' });
    expect(next.disabled).toBe(true);
    press('Pass to Player 1');
    expect(getGame()).toMatchObject({ confirmedIds: [] });

    hold();
    release();

    expect(next.disabled).toBe(false);
  });

  test.each([
    [
      'the pointer leaves',
      () => {
        return fireEvent.pointerMove(holdButton(), { ...FINGER, clientX: 90 });
      },
    ],
    [
      'the pointer is cancelled',
      () => {
        return fireEvent.pointerCancel(holdButton(), FINGER);
      },
    ],
    [
      'the window loses focus',
      () => {
        return fireEvent.blur(window);
      },
    ],
    [
      'the button loses focus',
      () => {
        return fireEvent.blur(holdButton());
      },
    ],
    [
      'the page is hidden',
      () => {
        return fireEvent(document, new Event('visibilitychange'));
      },
    ],
  ])('the secret is gone at once when %s', (_name, leave) => {
    openGame({ state: GamePlay.create({ count: 5 }) });
    hold();
    expect(getRows()).toHaveLength(4);

    leave();

    expect(readPage()).not.toMatch(SECRET_WORDS);
  });

  test('Space holds and releases for the keyboard', () => {
    openGame({ state: GamePlay.create({ count: 5 }) });

    fireEvent.keyDown(holdButton(), { key: ' ' });
    expect(getRows()).toHaveLength(4);
    fireEvent.keyUp(holdButton(), { key: ' ' });

    expect(readPage()).not.toMatch(SECRET_WORDS);
  });
});
