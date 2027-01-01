import { ApplicationError } from '@/common';
import { ActionTypes, Phases, QuestCards, type TActionType, type TPhase } from '@/constants';
import { type TGameAction, type TGameState } from '@/game';
import { describe, expect, test } from 'bun:test';
import { GamePlay } from '../helpers/game-play';

const atTeam = () => {
  return GamePlay.revealAll({ state: GamePlay.create({ count: 5 }) });
};

const atLady = () => {
  const created = GamePlay.create({ count: 5, hasLady: true });

  return GamePlay.playQuests({ state: GamePlay.revealAll({ state: created }), fails: [0, 1] });
};

const STATES: Record<TPhase, () => TGameState> = {
  [Phases.REVEAL]: () => {
    return GamePlay.create({ count: 5 });
  },
  [Phases.TEAM]: atTeam,
  [Phases.VOTE]: () => {
    return GamePlay.propose({ state: atTeam() });
  },
  [Phases.QUEST]: () => {
    return GamePlay.startQuest({ state: atTeam(), fails: 0 });
  },
  [Phases.QUEST_RESULT]: () => {
    return GamePlay.playQuest({ state: atTeam(), fails: 0 });
  },
  [Phases.LADY]: () => {
    return atLady();
  },
  [Phases.LADY_RESULT]: () => {
    const state = atLady();
    const playerId = GamePlay.getNameable({ state });

    return GamePlay.reduce({ state, action: { type: ActionTypes.USE_LADY, playerId } });
  },
  [Phases.ASSASSINATION]: () => {
    return GamePlay.playQuests({ state: atTeam(), fails: [0, 0, 0] });
  },
  [Phases.FINISHED]: () => {
    return GamePlay.playQuests({ state: atTeam(), fails: [1, 1, 1] });
  },
};

const ACTIONS: Record<TActionType, [TPhase[], TGameAction]> = {
  [ActionTypes.CONFIRM_REVEAL]: [
    [Phases.REVEAL],
    { type: ActionTypes.CONFIRM_REVEAL, playerId: 'p0' },
  ],
  [ActionTypes.PROPOSE_TEAM]: [
    [Phases.TEAM],
    { type: ActionTypes.PROPOSE_TEAM, team: ['p0', 'p1'] },
  ],
  [ActionTypes.SUBMIT_VOTES]: [
    [Phases.VOTE],
    { type: ActionTypes.SUBMIT_VOTES, votes: { p0: true, p1: true, p2: true, p3: true, p4: true } },
  ],
  [ActionTypes.PLAY_CARD]: [
    [Phases.QUEST],
    { type: ActionTypes.PLAY_CARD, playerId: 'p0', card: QuestCards.SUCCESS },
  ],
  [ActionTypes.CONTINUE]: [
    [Phases.QUEST_RESULT, Phases.LADY_RESULT],
    { type: ActionTypes.CONTINUE },
  ],
  [ActionTypes.USE_LADY]: [[Phases.LADY], { type: ActionTypes.USE_LADY, playerId: 'p0' }],
  [ActionTypes.ASSASSINATE]: [
    [Phases.ASSASSINATION],
    { type: ActionTypes.ASSASSINATE, playerId: 'p0' },
  ],
};

const CASES = Object.values(ACTIONS).flatMap(([rightPhases, action]) => {
  return Phases.values()
    .filter((phase) => {
      return !rightPhases.includes(phase);
    })
    .map((phase): [TActionType, TPhase, TGameAction] => {
      return [action.type, phase, action];
    });
});

describe('an action in the wrong phase', () => {
  test.each(CASES)('%s in the %s phase is refused', (_, phase, action) => {
    const state = STATES[phase]();
    const before = JSON.stringify(state);

    expect(state.phase).toBe(phase);
    expect(() => {
      return GamePlay.reduce({ state, action });
    }).toThrow(ApplicationError);
    expect(JSON.stringify(state)).toBe(before);
  });
});
