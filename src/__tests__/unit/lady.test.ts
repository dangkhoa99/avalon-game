import { ApplicationError } from '@/common';
import {
  ActionTypes,
  Phases,
  Roles,
  Sides,
  type TPhase,
  type TRole,
  type TSide,
} from '@/constants';
import { LadyRules, PlayerKnowledge, QuestRules, type TGameAction, type TGameState } from '@/game';
import { describe, expect, test } from 'bun:test';
import { GamePlay } from '../helpers/game-play';

const atTeam = (opts: { count: number; seed?: number; hasLady?: boolean }) => {
  const created = GamePlay.create({
    hasLady: true,
    optionalRoles: [Roles.MORDRED, Roles.OBERON],
    ...opts,
  });

  return GamePlay.revealAll({ state: created });
};

/** The Lady's first turn, after quest 2. */
const atLady = () => {
  return GamePlay.playQuests({ state: atTeam({ count: 7 }), fails: [0, 1] });
};

const name = (opts: { state: TGameState; playerId: string }) => {
  const { state, playerId } = opts;

  return GamePlay.reduce({ state, action: { type: ActionTypes.USE_LADY, playerId } });
};

const moveOn = (state: TGameState) => {
  return GamePlay.reduce({ state, action: { type: ActionTypes.CONTINUE } });
};

const expectRefused = (opts: { state: TGameState; action: TGameAction }) => {
  const before = JSON.stringify(opts.state);

  expect(() => {
    return GamePlay.reduce(opts);
  }).toThrow(ApplicationError);
  expect(JSON.stringify(opts.state)).toBe(before);
};

const roundTrip = (state: TGameState): unknown => {
  return JSON.parse(JSON.stringify(state));
};

describe('the first holder', () => {
  // Seeds chosen so the first leader sits in seat 0 (who wraps to the last) and elsewhere.
  test.each([
    [true, 'seat 0'],
    [false, 'another seat'],
  ])('sits right before the first leader, leader in seat 0: %p (%s)', (isFirstSeat) => {
    const states = Array.from({ length: 100 }, (_, index) => {
      return atTeam({ count: 7, seed: index + 1 });
    });
    const state = states.find((candidate) => {
      return (candidate.leaderIndex === 0) === isFirstSeat;
    });
    const leaderIndex = state?.leaderIndex ?? -1;
    const expected = state?.players[isFirstSeat ? 6 : leaderIndex - 1].id;

    expect(state && LadyRules.getHolderId({ state })).toBe(expected ?? '');
  });

  test('there is none when she is off, which is the default', () => {
    const state = GamePlay.create({ count: 7 });

    expect(state.lady).toBeNull();
    expect(LadyRules.getHolderId({ state })).toBeNull();
  });
});

describe('when she comes', () => {
  test('not after quest 1', () => {
    const state = GamePlay.playQuests({ state: atTeam({ count: 7 }), fails: [0] });

    expect(state.phase).toBe(Phases.TEAM);
  });

  test.each([[[0, 1]], [[0, 1, 0]], [[0, 1, 0, 2]]])('after quests %p', (fails) => {
    const state = GamePlay.playQuests({ state: atTeam({ count: 7 }), fails });

    expect(state.phase).toBe(Phases.LADY);
    expect(QuestRules.getQuestIndex({ state })).toBe(fails.length - 1);
    expect(roundTrip(state)).toEqual(state);
  });

  test.each<[number[], TPhase]>([
    [[1, 1, 1], Phases.FINISHED],
    [[0, 0, 0], Phases.ASSASSINATION],
  ])('not once the quests %p have decided', (fails, phase) => {
    const state = GamePlay.playQuests({ state: atTeam({ count: 7 }), fails });

    expect(state.phase).toBe(phase);
  });

  test('not when she is off', () => {
    const state = GamePlay.playQuests({
      state: atTeam({ count: 7, hasLady: false }),
      fails: [0, 1],
    });

    expect(state.phase).toBe(Phases.TEAM);
  });
});

describe('using her', () => {
  test('the named player holds her next and the next quest starts', () => {
    let state = atLady();
    const { leaderIndex } = state;
    const holderId = LadyRules.getHolderId({ state }) ?? '';
    const targetId = GamePlay.getNameable({ state });
    state = name({ state, playerId: targetId });

    expect(state).toMatchObject({ phase: Phases.LADY_RESULT, targetId });
    expect(LadyRules.getHolderId({ state })).toBe(holderId);
    expect(roundTrip(state)).toEqual(state);

    state = moveOn(state);

    expect(state.phase).toBe(Phases.TEAM);
    expect(state.lady?.uses).toEqual([{ questIndex: 1, holderId, targetId }]);
    expect(LadyRules.getHolderId({ state })).toBe(targetId);
    expect(state.leaderIndex).toBe((leaderIndex + 1) % 7);
    expect(QuestRules.getQuestIndex({ state })).toBe(2);
    expect(QuestRules.getRejectedCount({ state })).toBe(0);
  });

  test('never oneself, an earlier holder or an unknown player', () => {
    const first = atLady();
    const firstHolder = LadyRules.getHolderId({ state: first }) ?? '';
    const second = GamePlay.getNameable({ state: first });
    const afterFirst = moveOn(name({ state: first, playerId: second }));
    const state = GamePlay.playQuests({ state: afterFirst, fails: [0] });

    expect(state.phase).toBe(Phases.LADY);

    for (const playerId of [second, firstHolder, 'nobody']) {
      expect(LadyRules.canName({ state, playerId })).toBe(false);
      expectRefused({ state, action: { type: ActionTypes.USE_LADY, playerId } });
    }

    for (const playerId of [firstHolder, 'nobody']) {
      expect(LadyRules.canName({ state: first, playerId })).toBe(false);
      expectRefused({ state: first, action: { type: ActionTypes.USE_LADY, playerId } });
    }
  });

  test.each<[TRole, TSide]>([
    [Roles.MERLIN, Sides.GOOD],
    [Roles.SERVANT, Sides.GOOD],
    [Roles.MORDRED, Sides.EVIL],
    [Roles.OBERON, Sides.EVIL],
  ])('the %s shows as %s', (role, side) => {
    // Not every seed leaves the role free to be named, so take one that does.
    const states = Array.from({ length: 50 }, (_, index) => {
      return GamePlay.playQuests({
        state: atTeam({ count: 7, seed: index + 1 }),
        fails: [0, 1],
      });
    });
    const state = states.find((candidate) => {
      return LadyRules.canName({
        state: candidate,
        playerId: GamePlay.getId({ state: candidate, role }),
      });
    });

    if (!state) {
      throw ApplicationError.getError({ message: `[lady] no seed leaves ${role} free` });
    }

    const result = name({ state, playerId: GamePlay.getId({ state, role }) });

    expect(PlayerKnowledge.resolveLadySide({ state: result })).toBe(side);
  });

  test('the side is answered in the result phase only', () => {
    const state = atLady();
    const result = name({ state, playerId: GamePlay.getNameable({ state }) });

    const others = [state, moveOn(result), atTeam({ count: 7 })];

    for (const other of others) {
      expect(() => {
        return PlayerKnowledge.resolveLadySide({ state: other });
      }).toThrow(ApplicationError);
    }
  });

  test('the record holds neither a side nor a role', () => {
    const state = atLady();
    const end = moveOn(name({ state, playerId: GamePlay.getNameable({ state }) }));

    expect(Object.keys(end.lady?.uses[0] ?? {}).sort()).toEqual([
      'holderId',
      'questIndex',
      'targetId',
    ]);
  });
});
