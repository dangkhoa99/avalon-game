import { KnowledgeReasons, Roles, Sides, type TRole } from '@/constants';
import { PlayerKnowledge, RoleDealer, Shuffle } from '@/game';
import { describe, expect, test } from 'bun:test';
import { GameBuilder } from '../helpers/game';

const { MERLIN, PERCIVAL, SERVANT, ASSASSIN, MORGANA, MORDRED, OBERON, MINION } = Roles;

// p0 MERLIN, p1 PERCIVAL, p2 SERVANT, p3 ASSASSIN, p4 MORGANA, p5 MORDRED, p6 OBERON, p7 MINION
const players = GameBuilder.buildPlayers({
  roles: [MERLIN, PERCIVAL, SERVANT, ASSASSIN, MORGANA, MORDRED, OBERON, MINION],
});

const known = (playerIds: string[], reason: string) => {
  return playerIds.map((playerId) => {
    return { playerId, reason };
  });
};

describe('what each role knows', () => {
  test.each([
    ['Merlin sees evil but not Mordred', 'p0', known(['p3', 'p4', 'p6', 'p7'], 'EVIL')],
    ['Percival sees Merlin and Morgana', 'p1', known(['p0', 'p4'], 'MERLIN_OR_MORGANA')],
    ['a Servant sees nobody', 'p2', []],
    ['the Assassin does not see Oberon', 'p3', known(['p4', 'p5', 'p7'], 'FELLOW_EVIL')],
    ['Morgana does not see Oberon', 'p4', known(['p3', 'p5', 'p7'], 'FELLOW_EVIL')],
    ['Mordred does not see Oberon', 'p5', known(['p3', 'p4', 'p7'], 'FELLOW_EVIL')],
    ['Oberon sees nobody', 'p6', []],
    ['a Minion does not see Oberon', 'p7', known(['p3', 'p4', 'p5'], 'FELLOW_EVIL')],
  ])('%s', (_, playerId, expected) => {
    expect<unknown>(PlayerKnowledge.resolve({ players, playerId })).toEqual(expected);
  });

  test('Percival knows it is Merlin without Morgana', () => {
    const table = GameBuilder.buildPlayers({ roles: [PERCIVAL, MINION, MERLIN] });

    expect(PlayerKnowledge.resolve({ players: table, playerId: 'p0' })).toEqual([
      { playerId: 'p2', reason: KnowledgeReasons.MERLIN },
    ]);
  });

  test('no result carries a role', () => {
    const seen = players.flatMap((player) => {
      return PlayerKnowledge.resolve({ players, playerId: player.id });
    });
    const text = JSON.stringify(seen);

    for (const role of [MERLIN, PERCIVAL, SERVANT, ASSASSIN, MORDRED, OBERON, MINION]) {
      expect(text.replaceAll(KnowledgeReasons.MERLIN_OR_MORGANA, '')).not.toContain(role);
    }
  });

  test('an unknown player is refused', () => {
    expect(() => {
      return PlayerKnowledge.resolve({ players, playerId: 'nobody' });
    }).toThrow('[PlayerKnowledge.resolve]');
  });

  test("Percival's order does not tell who Merlin is and does not change", () => {
    const merlinFirst = new Set<boolean>();

    for (let seed = 1; seed <= 50; seed += 1) {
      const table = RoleDealer.deal({
        seats: GameBuilder.buildSeats({ count: 7 }),
        optionalRoles: [PERCIVAL, MORGANA],
        rng: GameBuilder.buildRng({ seed }),
      });
      const percival = table.find((player) => {
        return player.role === PERCIVAL;
      });
      const merlin = table.find((player) => {
        return player.role === MERLIN;
      });
      const opts = { players: table, playerId: percival?.id ?? '' };
      const seen = PlayerKnowledge.resolve(opts);

      expect(seen).toHaveLength(2);
      expect(PlayerKnowledge.resolve(opts)).toEqual(seen);
      merlinFirst.add(seen[0].playerId === merlin?.id);
    }

    expect(merlinFirst.size).toBe(2);
  });
});

describe('what a player is', () => {
  test.each([
    ['p0', MERLIN, Sides.GOOD],
    ['p6', OBERON, Sides.EVIL],
  ])('%s is the %s', (playerId, role, side) => {
    expect<unknown>(PlayerKnowledge.resolveOwn({ players, playerId })).toEqual({ role, side });
  });

  test('an unknown player is refused', () => {
    expect(() => {
      return PlayerKnowledge.resolveOwn({ players, playerId: 'nobody' });
    }).toThrow('[PlayerKnowledge.resolveOwn]');
  });
});

describe('roles in play', () => {
  const rolesOf = (roles: TRole[]) => {
    return PlayerKnowledge.getRolesInPlay({ players: GameBuilder.buildPlayers({ roles }) });
  };

  test('lists each role once', () => {
    expect(rolesOf([MINION, SERVANT, MERLIN, SERVANT, MINION])).toEqual([MERLIN, SERVANT, MINION]);
  });

  test('another seat order gives the same list', () => {
    const roles: TRole[] = [MERLIN, PERCIVAL, SERVANT, MORGANA, MORDRED];

    expect(rolesOf([...roles].reverse())).toEqual(rolesOf(roles));
  });

  test('a role that is not dealt is not listed', () => {
    const listed = rolesOf([MERLIN, SERVANT, SERVANT, MINION, OBERON]);

    expect(listed).not.toContain(PERCIVAL);
    expect(listed).not.toContain(MORGANA);
    expect(listed).not.toContain(MORDRED);
  });
});

describe('shuffle', () => {
  test('every order of three items comes up about equally often', () => {
    const rng = GameBuilder.buildRng({ seed: 42 });
    const counts = new Map<string, number>();

    for (let run = 0; run < 6000; run += 1) {
      const order = Shuffle.run({ items: ['a', 'b', 'c'], rng }).join('');
      counts.set(order, (counts.get(order) ?? 0) + 1);
    }

    expect(counts.size).toBe(6);

    const totals = [...counts.values()];

    for (const count of totals) {
      expect(Math.abs(count - 1000)).toBeLessThan(120);
    }
  });
});
