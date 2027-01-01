import { ApplicationError } from '@/common';
import { ActionTypes, Phases, Sides, type TPhase, WinReasons } from '@/constants';
import { QuestRules, type TGameAction, type TGameState } from '@/game';
import { describe, expect, test } from 'bun:test';
import { GamePlay } from '../helpers/game-play';

const idsOf = (state: TGameState) => {
  return state.players.map((player) => {
    return player.id;
  });
};

const atTeam = (count: number) => {
  return GamePlay.revealAll({ state: GamePlay.create({ count }) });
};

const atVote = (count: number) => {
  return GamePlay.propose({ state: atTeam(count) });
};

const expectRefused = (opts: { state: TGameState; action: TGameAction }) => {
  const before = JSON.stringify(opts.state);

  expect(() => {
    return GamePlay.reduce(opts);
  }).toThrow(ApplicationError);
  expect(JSON.stringify(opts.state)).toBe(before);
};

describe('a new game', () => {
  test('starts at the reveal with nobody confirmed and an empty first quest', () => {
    const state = GamePlay.create({ count: 5 });

    expect(state).toMatchObject({ phase: Phases.REVEAL, confirmedIds: [] });
    expect(state.quests).toEqual([{ proposals: [] }]);
    expect(state.players).toHaveLength(5);
  });

  test('the first leader is random over every seat', () => {
    const leaders = new Set<number>();

    for (let seed = 1; seed <= 100; seed += 1) {
      leaders.add(GamePlay.create({ count: 5, seed }).leaderIndex);
    }

    expect([...leaders].sort()).toEqual([0, 1, 2, 3, 4]);
  });
});

describe('from the reveal to the quest', () => {
  test('confirmations come in any order and the last one opens the team choice', () => {
    let state = GamePlay.create({ count: 5 });
    const order = idsOf(state).reverse();

    for (const playerId of order) {
      expect(state.phase).toBe(Phases.REVEAL);
      state = GamePlay.reduce({ state, action: { type: ActionTypes.CONFIRM_REVEAL, playerId } });
    }

    expect(state.phase).toBe(Phases.TEAM);
  });

  test('an approved team reaches the quest with its proposal kept', () => {
    const team = atTeam(5);
    const proposed = GamePlay.propose({ state: team });
    const leaderId = team.players[team.leaderIndex].id;

    expect(proposed).toMatchObject({ phase: Phases.VOTE, team: ['p0', 'p1'] });

    const state = GamePlay.vote({ state: proposed, approvals: 3 });

    expect(state.phase).toBe(Phases.QUEST);
    expect(state.leaderIndex).toBe(team.leaderIndex);
    expect(state.quests).toEqual([
      {
        proposals: [
          {
            leaderId,
            team: ['p0', 'p1'],
            votes: { p0: true, p1: true, p2: true, p3: false, p4: false },
          },
        ],
      },
    ]);
    expect<unknown>(JSON.parse(JSON.stringify(state))).toEqual(state);
  });

  test('the leader may be left out of or take part in the team', () => {
    const state = atTeam(5);
    const leaderId = state.players[state.leaderIndex].id;
    const other = idsOf(state).find((id) => {
      return id !== leaderId;
    });
    const team = [leaderId, other ?? ''];
    const proposed = GamePlay.reduce({
      state,
      action: { type: ActionTypes.PROPOSE_TEAM, team },
    });

    expect(proposed).toMatchObject({ phase: Phases.VOTE, team });
  });

  test.each<[number, number, TPhase]>([
    [5, 2, Phases.TEAM],
    [5, 3, Phases.QUEST],
    [6, 2, Phases.TEAM],
    [6, 3, Phases.TEAM],
    [6, 4, Phases.QUEST],
  ])('%i players with %i approvals', (count, approvals, phase) => {
    expect(GamePlay.vote({ state: atVote(count), approvals }).phase).toBe(phase);
  });

  test('the team size is the one of the current quest', () => {
    expect(QuestRules.getTeamSize({ state: atTeam(5) })).toBe(2);
    expect(QuestRules.getTeamSize({ state: atTeam(8) })).toBe(3);
  });
});

describe('rejections', () => {
  test('the leader moves clockwise and the fifth rejection wins the game for Evil', () => {
    let state = atTeam(5);
    const first = state.leaderIndex;
    const leaders: number[] = [];

    for (let rejection = 1; rejection <= 4; rejection += 1) {
      leaders.push(state.leaderIndex);
      state = GamePlay.vote({ state: GamePlay.propose({ state }), approvals: 0 });

      expect(state.phase).toBe(Phases.TEAM);
      expect(QuestRules.getRejectedCount({ state })).toBe(rejection);
      expect(QuestRules.getQuestIndex({ state })).toBe(0);
    }

    leaders.push(state.leaderIndex);
    state = GamePlay.vote({ state: GamePlay.propose({ state }), approvals: 0 });

    expect(state).toMatchObject({
      phase: Phases.FINISHED,
      winner: Sides.EVIL,
      reason: WinReasons.FIVE_REJECTIONS,
    });
    expect(leaders).toEqual(
      [0, 1, 2, 3, 4].map((step) => {
        return (first + step) % 5;
      }),
    );
    expect<unknown>(JSON.parse(JSON.stringify(state))).toEqual(state);
  });

  test('the fifth team can still be approved', () => {
    let state = atTeam(5);

    for (let rejection = 1; rejection <= 4; rejection += 1) {
      state = GamePlay.vote({ state: GamePlay.propose({ state }), approvals: 2 });
    }

    state = GamePlay.vote({ state: GamePlay.propose({ state }), approvals: 3 });

    expect(state.phase).toBe(Phases.QUEST);
    expect(QuestRules.getRejectedCount({ state })).toBe(4);
  });
});

describe('wrong actions', () => {
  const finished = () => {
    let state = atTeam(5);

    for (let rejection = 1; rejection <= 5; rejection += 1) {
      state = GamePlay.vote({ state: GamePlay.propose({ state }), approvals: 0 });
    }

    return state;
  };

  const states: Record<string, () => TGameState> = {
    [Phases.REVEAL]: () => {
      return GamePlay.create({ count: 5 });
    },
    [Phases.TEAM]: () => {
      return atTeam(5);
    },
    [Phases.VOTE]: () => {
      return atVote(5);
    },
    [Phases.QUEST]: () => {
      return GamePlay.vote({ state: atVote(5), approvals: 5 });
    },
    [Phases.FINISHED]: finished,
  };

  const actions: [string, TGameAction][] = [
    [Phases.REVEAL, { type: ActionTypes.CONFIRM_REVEAL, playerId: 'p0' }],
    [Phases.TEAM, { type: ActionTypes.PROPOSE_TEAM, team: ['p0', 'p1'] }],
    [
      Phases.VOTE,
      {
        type: ActionTypes.SUBMIT_VOTES,
        votes: { p0: true, p1: true, p2: true, p3: true, p4: true },
      },
    ],
  ];

  const wrongPhases = actions.flatMap(([rightPhase, action]) => {
    return Phases.values()
      .filter((phase) => {
        return phase !== rightPhase;
      })
      .map((phase): [string, string, TGameAction] => {
        return [action.type, phase, action];
      });
  });

  test.each(wrongPhases)('%s in the %s phase', (_, phase, action) => {
    expectRefused({ state: states[phase](), action });
  });

  test('confirming twice', () => {
    const action: TGameAction = { type: ActionTypes.CONFIRM_REVEAL, playerId: 'p0' };
    const state = GamePlay.reduce({ state: GamePlay.create({ count: 5 }), action });

    expectRefused({ state, action });
  });

  test('confirming for an unknown player', () => {
    expectRefused({
      state: GamePlay.create({ count: 5 }),
      action: { type: ActionTypes.CONFIRM_REVEAL, playerId: 'p5' },
    });
  });

  test.each([
    ['too small', ['p0']],
    ['too big', ['p0', 'p1', 'p2']],
    ['with a doubled player', ['p0', 'p0']],
    ['with an unknown player', ['p0', 'p5']],
  ])('a team %s', (_, team) => {
    expectRefused({ state: atTeam(5), action: { type: ActionTypes.PROPOSE_TEAM, team } });
  });

  const ballots: [string, Record<string, boolean>][] = [
    ['with one missing', { p0: true, p1: true, p2: true, p3: true }],
    ['with one extra', { p0: true, p1: true, p2: true, p3: true, p4: true, p5: true }],
    [
      'with an unknown player for a seated one',
      { p0: true, p1: true, p2: true, p3: true, p5: true },
    ],
  ];

  test.each(ballots)('votes %s', (_, votes) => {
    expectRefused({ state: atVote(5), action: { type: ActionTypes.SUBMIT_VOTES, votes } });
  });
});
