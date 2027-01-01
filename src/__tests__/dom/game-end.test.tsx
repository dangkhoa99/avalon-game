import { OptionalRoles, Phases, RoleKeys, Roles, Sides } from '@/constants';
import { i18n } from '@/i18n';
import { fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, jest, test } from 'bun:test';
import { resetApp, skipGuard } from '../helpers/app';
import { GamePlay } from '../helpers/game-play';
import { getGame, openGame, press, readPage, wait } from '../helpers/play';
import { States } from '../helpers/states';

beforeEach(async () => {
  await resetApp();
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

/** The public intro speaks of Evil, Merlin and the Assassin; no other role word may show. */
const ROLE_WORDS = /Percival|Servant|Morgana|Mordred|Oberon|Minion/;

/** "Assassin" and "Merlin" are in the public texts of this phase. */
const NAMED_ROLES = /Merlin\b.*Merlin\b.*Merlin\b/;

const getName = (playerId: string) => {
  return (
    getGame().players.find((player) => {
      return player.id === playerId;
    })?.name ?? ''
  );
};

const seat = (name: string) => {
  return screen.getByRole('button', { name: new RegExp(`^${name}\\b`) });
};

const nameAs = (playerId: string) => {
  press('I am the Assassin');
  wait(500);
  fireEvent.click(seat(getName(playerId)));
  press('Name');
  const dialog = screen.getByRole('alertdialog');
  skipGuard();
  fireEvent.click(within(dialog).getByRole('button', { name: 'Name this player' }));
  wait(500);
};

describe('assassination', () => {
  test.each([
    ['Merlin', 'It was Merlin', 'Evil wins'],
    ['a good player', 'It was not Merlin', 'Good wins'],
    ['an ally', 'It was not Merlin', 'Good wins'],
  ])('naming %s answers after 1.8 s and then shows the winner', (who, answer, winner) => {
    openGame({ state: States.inAssassination() });
    const state = getGame();
    const targets: Record<string, string> = {
      Merlin: GamePlay.getId({ state, role: Roles.MERLIN }),
      'a good player': GamePlay.getId({ state, role: Roles.SERVANT }),
      'an ally': States.getEvilAlly({ state }),
    };
    nameAs(targets[who]);
    expect(readPage()).not.toMatch(ROLE_WORDS);
    expect(screen.queryByText(answer)).toBeNull();
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'See the result' }).disabled).toBe(
      true,
    );

    wait(1299);
    expect(screen.queryByText(answer)).toBeNull();
    wait(1);

    expect(screen.getByText(answer)).toBeDefined();
    press('See the result');
    wait(500);
    expect(screen.getByRole('heading', { name: winner })).toBeDefined();
  });

  test('the Assassin cannot name himself, and nothing tells who is evil', () => {
    openGame({ state: States.inAssassination() });
    expect(readPage()).not.toMatch(ROLE_WORDS);
    press('I am the Assassin');
    wait(500);

    fireEvent.click(seat(getName(GamePlay.getId({ state: getGame(), role: Roles.ASSASSIN }))));

    expect(screen.getByText('The Assassin cannot pick this name')).toBeDefined();
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Name' }).disabled).toBe(true);
    expect(readPage()).not.toMatch(ROLE_WORDS);
    expect(readPage()).not.toMatch(NAMED_ROLES);
  });
});

describe('end of the game', () => {
  test.each([
    [
      'five rejections',
      () => {
        return States.inFiveRejections();
      },
      'Evil wins',
      'Five teams were rejected in one quest.',
    ],
    [
      'three failed quests',
      () => {
        return States.inThreeFails();
      },
      'Evil wins',
      'Three quests have failed.',
    ],
  ])('%s: winner, reason and every role', (_name, build, winner, reason) => {
    openGame({ state: build() });

    expect(screen.getByRole('heading', { name: winner })).toBeDefined();
    expect(screen.getByText(reason)).toBeDefined();

    const { players } = getGame();

    for (const player of players) {
      const row = screen.getByText(player.name).closest('li');
      expect(row?.textContent).toContain(i18n.t(RoleKeys.NAME[player.role]));
    }
  });

  test.each([
    [Roles.MERLIN, 'Evil wins', 'The Assassin found Merlin.'],
    [Roles.SERVANT, 'Good wins', 'The Assassin was wrong. Merlin is safe.'],
  ] as const)(
    'after the Assassin names %s it says who was named and each card',
    (role, winner, reason) => {
      const before = States.inAssassination();
      const targetId = GamePlay.getId({ state: before, role });
      openGame({ state: States.assassinate({ playerId: targetId, state: before }) });
      const { players, quests } = getGame();

      expect(screen.getByRole('heading', { name: winner })).toBeDefined();
      expect(screen.getByText(reason)).toBeDefined();

      for (const player of players) {
        const row = screen.getByText(player.name).closest('li')?.textContent ?? '';
        expect(row.includes('named by the Assassin')).toBe(player.id === targetId);

        for (const number of [1, 2, 3]) {
          const card = quests[number - 1].cards[player.id];
          const word = card === undefined ? 'not on it' : card === 'FAIL' ? 'Fail' : 'Success';
          expect(row).toContain(`Quest ${number}: ${word}`);
        }
      }
    },
  );

  test('play again keeps names, seats, roles and Lady and nothing else', () => {
    const state = GamePlay.playQuests({
      state: GamePlay.revealAll({
        state: GamePlay.create({
          count: 7,
          optionalRoles: OptionalRoles.values().slice(0, 2),
          hasLady: true,
        }),
      }),
      fails: [1, 1, 1],
    });
    openGame({ state });

    press('Play again together');
    wait(500);

    const next = getGame();
    expect(next.phase).toBe(Phases.REVEAL);
    expect(
      next.players.map((player) => {
        return player.name;
      }),
    ).toEqual(
      state.players.map((player) => {
        return player.name;
      }),
    );
    expect(
      next.players
        .map((player) => {
          return player.role;
        })
        .toSorted(),
    ).toEqual(
      state.players
        .map((player) => {
          return player.role;
        })
        .toSorted(),
    );
    expect(next.quests).toEqual([{ proposals: [], cards: {} }]);
    expect(next.lady?.uses).toEqual([]);
    expect(screen.getByRole('heading', { name: /^Pass the phone to/ })).toBeDefined();
  });

  test('a finished game offers no Continue at home', () => {
    openGame({ state: States.inThreeFails() });

    press('Home');
    wait(500);

    expect(screen.getByRole('button', { name: 'New game' })).toBeDefined();
    expect(screen.queryByRole('button', { name: /Continue/ })).toBeNull();
    expect(Sides.values()).toHaveLength(2);
  });
});
