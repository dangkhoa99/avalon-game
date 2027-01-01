import { ApplicationError } from '@/common';
import {
  ActionTypes,
  Phases,
  QuestCards,
  Roles,
  Sides,
  type TQuestCard,
  type TRole,
  type TSide,
  type TWinReason,
  WinReasons,
} from '@/constants';
import { QuestRules, type TGameAction, type TGameState } from '@/game';
import { describe, expect, test } from 'bun:test';
import { GamePlay } from '../helpers/game-play';

const atTeam = (count: number) => {
  return GamePlay.revealAll({ state: GamePlay.create({ count }) });
};

const play = (opts: { state: TGameState; playerId: string; card: TQuestCard }) => {
  const { state, playerId, card } = opts;

  return GamePlay.reduce({ state, action: { type: ActionTypes.PLAY_CARD, playerId, card } });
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

describe('playing quest cards', () => {
  /** 7 players, quest 1: the team is one evil player and one good player. */
  const atQuest = () => {
    return GamePlay.startQuest({ state: atTeam(7), fails: 1 });
  };

  test('cards come one by one, in any order, and are kept until the last one', () => {
    let state = atQuest();
    const [evil, good] = QuestRules.getTeam({ state });

    state = play({ state, playerId: good, card: QuestCards.SUCCESS });

    expect(state.phase).toBe(Phases.QUEST);
    expect(state.quests[0].cards).toEqual({ [good]: QuestCards.SUCCESS });
    expect(QuestRules.getFailCount({ state, questIndex: 0 })).toBeNull();
    expect(roundTrip(state)).toEqual(state);

    state = play({ state, playerId: evil, card: QuestCards.FAIL });

    expect(state.phase).toBe(Phases.QUEST_RESULT);
    expect(QuestRules.getFailCount({ state, questIndex: 0 })).toBe(1);
    expect(QuestRules.getScore({ state })).toEqual({ succeeded: 0, failed: 1 });
  });

  test('evil may play Success', () => {
    let state = atQuest();
    const team = QuestRules.getTeam({ state });

    for (const playerId of team) {
      state = play({ state, playerId, card: QuestCards.SUCCESS });
    }

    expect(QuestRules.getScore({ state })).toEqual({ succeeded: 1, failed: 0 });
  });

  test('Good may not play Fail', () => {
    const state = atQuest();
    const [evil, good] = QuestRules.getTeam({ state });

    expect(QuestRules.canPlay({ state, playerId: good, card: QuestCards.FAIL })).toBe(false);
    expect(QuestRules.canPlay({ state, playerId: good, card: QuestCards.SUCCESS })).toBe(true);
    expect(QuestRules.canPlay({ state, playerId: evil, card: QuestCards.FAIL })).toBe(true);
    expectRefused({
      state,
      action: { type: ActionTypes.PLAY_CARD, playerId: good, card: QuestCards.FAIL },
    });
  });

  test('a member plays once and nobody outside the team plays', () => {
    const start = atQuest();
    const team = QuestRules.getTeam({ state: start });
    const state = play({ state: start, playerId: team[0], card: QuestCards.SUCCESS });
    const outsider = state.players.find((player) => {
      return !team.includes(player.id);
    });

    for (const playerId of [team[0], outsider?.id ?? '', 'nobody']) {
      expect(QuestRules.canPlay({ state, playerId, card: QuestCards.SUCCESS })).toBe(false);
      expectRefused({
        state,
        action: { type: ActionTypes.PLAY_CARD, playerId, card: QuestCards.SUCCESS },
      });
    }
  });
});

describe('Fail cards needed', () => {
  test.each([
    [6, 1, { succeeded: 2, failed: 2 }],
    [6, 2, { succeeded: 2, failed: 2 }],
    [7, 1, { succeeded: 3, failed: 1 }],
    [7, 2, { succeeded: 2, failed: 2 }],
  ])('%i players, quest 4 with %i Fail', (count, fails, score) => {
    const before = GamePlay.playQuests({ state: atTeam(count), fails: [0, 0, 1] });
    const state = GamePlay.playQuest({ state: before, fails });

    expect(QuestRules.getFailCount({ state, questIndex: 3 })).toBe(fails);
    expect(QuestRules.getScore({ state })).toEqual(score);
  });

  test.each([
    [1, []],
    [2, [0]],
    [3, [0, 0]],
    [5, [0, 0, 1, 2]],
  ])('7 players, quest %i fails with one Fail', (quest, earlier) => {
    const before = GamePlay.playQuests({ state: atTeam(7), fails: earlier });
    const failed = QuestRules.getScore({ state: before }).failed;
    const state = GamePlay.playQuest({ state: before, fails: 1 });

    expect(QuestRules.getQuestIndex({ state })).toBe(quest - 1);
    expect(QuestRules.getScore({ state }).failed).toBe(failed + 1);
  });
});

describe('the result of one quest', () => {
  test('is unknown until the last card is in', () => {
    const state = GamePlay.startQuest({ state: atTeam(7), fails: 1 });
    const [playerId] = QuestRules.getTeam({ state });
    const partly = play({ state, playerId, card: QuestCards.SUCCESS });

    expect(QuestRules.isFailed({ state: partly, questIndex: 0 })).toBeNull();
    expect(QuestRules.isFailed({ state, questIndex: 4 })).toBeNull();
  });

  test.each([
    [1, 0, false],
    [4, 1, false],
    [4, 2, true],
    [1, 1, true],
  ])('quest %i with %i Fail: failed %p', (quest, fails, isFailed) => {
    const before = GamePlay.playQuests({
      state: atTeam(7),
      fails: [0, 0, 1].slice(0, quest - 1),
    });
    const state = GamePlay.playQuest({ state: before, fails });

    expect(QuestRules.isFailed({ state, questIndex: quest - 1 })).toBe(isFailed);
  });
});

describe('after a quest', () => {
  test('the next quest starts with the next leader and no rejection', () => {
    let state = atTeam(5);
    state = GamePlay.vote({ state: GamePlay.propose({ state }), approvals: 0 });
    const leader = state.leaderIndex;
    state = GamePlay.playQuests({ state, fails: [0] });

    expect(state.phase).toBe(Phases.TEAM);
    expect(state.leaderIndex).toBe((leader + 1) % 5);
    expect(QuestRules.getQuestIndex({ state })).toBe(1);
    expect(QuestRules.getRejectedCount({ state })).toBe(0);
    expect(QuestRules.getTeamSize({ state })).toBe(3);
  });

  test.each([[[1, 1, 1]], [[0, 1, 0, 1, 1]]])('the third fail ends the game: %p', (fails) => {
    const state = GamePlay.playQuests({ state: atTeam(5), fails });

    expect(state).toMatchObject({
      phase: Phases.FINISHED,
      winner: Sides.EVIL,
      reason: WinReasons.THREE_FAILED_QUESTS,
    });
  });

  test.each([[[0, 0, 0]], [[1, 0, 1, 0, 0]]])(
    'the third success leads to the assassination: %p',
    (fails) => {
      const state = GamePlay.playQuests({ state: atTeam(5), fails });

      expect(state.phase).toBe(Phases.ASSASSINATION);
      expect(roundTrip(state)).toEqual(state);
    },
  );
});

describe('the assassination', () => {
  const atAssassination = () => {
    const created = GamePlay.create({ count: 7, optionalRoles: [Roles.OBERON] });

    return GamePlay.playQuests({
      state: GamePlay.revealAll({ state: created }),
      fails: [0, 0, 0],
    });
  };

  test.each<[TRole, TSide, TWinReason]>([
    [Roles.MERLIN, Sides.EVIL, WinReasons.MERLIN_ASSASSINATED],
    [Roles.SERVANT, Sides.GOOD, WinReasons.MERLIN_SURVIVED],
    [Roles.OBERON, Sides.GOOD, WinReasons.MERLIN_SURVIVED],
  ])('naming the %s', (role, winner, reason) => {
    const state = atAssassination();
    const targetId = GamePlay.getId({ state, role });
    const end = GamePlay.reduce({
      state,
      action: { type: ActionTypes.ASSASSINATE, playerId: targetId },
    });

    expect(end).toMatchObject({ phase: Phases.FINISHED, winner, reason, targetId });
  });

  test('the Assassin and an unknown player cannot be named', () => {
    const state = atAssassination();
    const assassin = GamePlay.getId({ state, role: Roles.ASSASSIN });

    for (const playerId of [assassin, 'nobody']) {
      expectRefused({ state, action: { type: ActionTypes.ASSASSINATE, playerId } });
    }
  });
});
