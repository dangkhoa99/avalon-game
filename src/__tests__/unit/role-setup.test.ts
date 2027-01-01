import {
  PlayerCountRules,
  Roles,
  SetupProblems,
  type TOptionalRole,
  type TRole,
  type TSetupProblem,
} from '@/constants';
import { RoleDealer, RoleSetup } from '@/game';
import { describe, expect, test } from 'bun:test';
import { GameBuilder } from '../helpers/game';

const { MERLIN, PERCIVAL, SERVANT, ASSASSIN, MORGANA, MORDRED, OBERON } = Roles;

const TABLE: [number, number, number, number[], number[]][] = [
  [5, 3, 2, [2, 3, 2, 3, 3], [1, 1, 1, 1, 1]],
  [6, 4, 2, [2, 3, 4, 3, 4], [1, 1, 1, 1, 1]],
  [7, 4, 3, [2, 3, 3, 4, 4], [1, 1, 1, 2, 1]],
  [8, 5, 3, [3, 4, 4, 5, 5], [1, 1, 1, 2, 1]],
  [9, 6, 3, [3, 4, 4, 5, 5], [1, 1, 1, 2, 1]],
  [10, 6, 4, [3, 4, 4, 5, 5], [1, 1, 1, 2, 1]],
];

const DEFAULT_DEALS: [number, TRole[]][] = [
  [5, [MERLIN, PERCIVAL, SERVANT, ASSASSIN, MORGANA]],
  [6, [MERLIN, PERCIVAL, SERVANT, SERVANT, ASSASSIN, MORGANA]],
  [7, [MERLIN, PERCIVAL, SERVANT, SERVANT, ASSASSIN, MORGANA, MORDRED]],
  [8, [MERLIN, PERCIVAL, SERVANT, SERVANT, SERVANT, ASSASSIN, MORGANA, MORDRED]],
  [9, [MERLIN, PERCIVAL, SERVANT, SERVANT, SERVANT, SERVANT, ASSASSIN, MORGANA, MORDRED]],
  [10, [MERLIN, PERCIVAL, SERVANT, SERVANT, SERVANT, SERVANT, ASSASSIN, MORGANA, MORDRED, OBERON]],
];

const deal = (opts: { count: number; optionalRoles: readonly TOptionalRole[]; seed: number }) => {
  return RoleDealer.deal({
    seats: GameBuilder.buildSeats({ count: opts.count }),
    optionalRoles: opts.optionalRoles,
    rng: GameBuilder.buildRng({ seed: opts.seed }),
  });
};

const rolesOf = (players: { role: TRole }[]) => {
  return players
    .map((player) => {
      return player.role;
    })
    .sort();
};

describe('player table', () => {
  test.each(TABLE)('%i players', (count, good, evil, teamSizes, failsNeeded) => {
    expect(PlayerCountRules.BY_PLAYER_COUNT[count]).toMatchObject({
      good,
      evil,
      teamSizes,
      failsNeeded,
    });
  });
});

describe('dealing', () => {
  test.each(DEFAULT_DEALS)('the default set of %i players', (count, expected) => {
    const optionalRoles = RoleSetup.getDefaultRoles({ playerCount: count });
    const players = deal({ count, optionalRoles, seed: 1 });

    expect(rolesOf(players)).toEqual([...expected].sort());
    expect(
      players.map((player) => {
        return player.id;
      }),
    ).toEqual(
      GameBuilder.buildSeats({ count }).map((seat) => {
        return seat.id;
      }),
    );
    expect(RoleSetup.getProblems({ playerCount: count, optionalRoles })).toEqual([]);
  });

  test('no optional role fills the places with Servants and Minions', () => {
    const players = deal({ count: 7, optionalRoles: [], seed: 1 });

    const expected: TRole[] = [
      MERLIN,
      SERVANT,
      SERVANT,
      SERVANT,
      ASSASSIN,
      Roles.MINION,
      Roles.MINION,
    ];

    expect(rolesOf(players)).toEqual(expected.sort());
  });

  test('the same seed gives the same deal and another seed another', () => {
    const optionalRoles = RoleSetup.getDefaultRoles({ playerCount: 10 });
    const first = deal({ count: 10, optionalRoles, seed: 7 });

    expect(deal({ count: 10, optionalRoles, seed: 7 })).toEqual(first);
    expect(deal({ count: 10, optionalRoles, seed: 8 })).not.toEqual(first);
  });

  test('a setup with a problem is not dealt', () => {
    expect(() => {
      return deal({ count: 4, optionalRoles: [], seed: 1 });
    }).toThrow(SetupProblems.PLAYER_COUNT);
  });
});

describe('setup problems', () => {
  const check = (playerCount: number, optionalRoles: readonly TOptionalRole[]) => {
    return RoleSetup.getProblems({ playerCount, optionalRoles });
  };

  test('the player count is 5 to 10', () => {
    expect(check(4, [])).toEqual([SetupProblems.PLAYER_COUNT]);
    expect(check(5, [])).toEqual([]);
    expect(check(10, [])).toEqual([]);
    expect(check(11, [])).toEqual([SetupProblems.PLAYER_COUNT]);
  });

  test('special evil roles fit the evil places', () => {
    const tooMany: TSetupProblem[] = [SetupProblems.TOO_MANY_EVIL_ROLES];

    expect(check(6, [MORDRED])).toEqual([]);
    expect(check(6, [MORDRED, OBERON])).toEqual(tooMany);
    expect(check(7, [MORDRED, OBERON])).toEqual([]);
    expect(check(7, [PERCIVAL, MORGANA, MORDRED, OBERON])).toEqual(tooMany);
    expect(check(10, [PERCIVAL, MORGANA, MORDRED, OBERON])).toEqual([]);
  });

  test('Morgana needs Percival', () => {
    expect(check(7, [MORGANA])).toEqual([SetupProblems.MORGANA_WITHOUT_PERCIVAL]);
    expect(check(7, [PERCIVAL, MORGANA])).toEqual([]);
  });

  test('Percival at 5 players needs Mordred or Morgana', () => {
    expect(check(5, [PERCIVAL])).toEqual([SetupProblems.PERCIVAL_NEEDS_MORDRED_OR_MORGANA]);
    expect(check(5, [PERCIVAL, MORDRED])).toEqual([]);
    expect(check(5, [PERCIVAL, MORGANA])).toEqual([]);
    expect(check(6, [PERCIVAL])).toEqual([]);
  });

  test('every problem is reported at once', () => {
    expect(check(5, [MORGANA, MORDRED])).toEqual([
      SetupProblems.TOO_MANY_EVIL_ROLES,
      SetupProblems.MORGANA_WITHOUT_PERCIVAL,
    ]);
    expect(check(11, [MORGANA])).toEqual([
      SetupProblems.PLAYER_COUNT,
      SetupProblems.MORGANA_WITHOUT_PERCIVAL,
    ]);
  });
});
