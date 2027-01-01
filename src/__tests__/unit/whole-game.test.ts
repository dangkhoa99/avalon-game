import { ApplicationError } from '@/common';
import {
  ActionTypes,
  Phases,
  QuestCards,
  Roles,
  type TQuestCard,
  type TWinReason,
  WinReasons,
} from '@/constants';
import {
  GameCreator,
  GameEngine,
  QuestRules,
  RoleSetup,
  Shuffle,
  type TGameAction,
  type TGameState,
} from '@/game';
import { describe, expect, test } from 'bun:test';
import { GameBuilder } from '../helpers/game';

const GAMES = 1000;

/** 10 reveals, then 5 quests of 5 proposals, 5 votes, 5 cards and a continue, then the Assassin. */
const MAX_STEPS = 100;

const pick = <Item>(items: readonly Item[], rng: () => number): Item => {
  return items[Math.floor(rng() * items.length)];
};

const getIds = (state: TGameState) => {
  return state.players.map((player) => {
    return player.id;
  });
};

/** A random action among the legal ones of the current phase. */
const getAction = (state: TGameState, rng: () => number): TGameAction => {
  switch (state.phase) {
    case Phases.REVEAL: {
      const waiting = getIds(state).filter((id) => {
        return !state.confirmedIds.includes(id);
      });

      return { type: ActionTypes.CONFIRM_REVEAL, playerId: pick(waiting, rng) };
    }
    case Phases.TEAM: {
      const shuffled = Shuffle.run({ items: getIds(state), rng });
      const team = shuffled.slice(0, QuestRules.getTeamSize({ state }));

      return { type: ActionTypes.PROPOSE_TEAM, team };
    }
    case Phases.VOTE: {
      const votes = getIds(state).map((id) => {
        return [id, rng() < 0.5];
      });

      return { type: ActionTypes.SUBMIT_VOTES, votes: Object.fromEntries(votes) };
    }
    case Phases.QUEST: {
      const moves = QuestRules.getTeam({ state }).flatMap((playerId) => {
        return QuestCards.values()
          .filter((card) => {
            return QuestRules.canPlay({ state, playerId, card });
          })
          .map((card): { playerId: string; card: TQuestCard } => {
            return { playerId, card };
          });
      });

      return { type: ActionTypes.PLAY_CARD, ...pick(moves, rng) };
    }
    case Phases.QUEST_RESULT: {
      return { type: ActionTypes.CONTINUE };
    }
    case Phases.ASSASSINATION: {
      const targets = state.players.filter((player) => {
        return player.role !== Roles.ASSASSIN;
      });

      return { type: ActionTypes.ASSASSINATE, playerId: pick(targets, rng).id };
    }
    default: {
      throw ApplicationError.getError({ message: '[whole-game] the game is over' });
    }
  }
};

const playGame = (count: number, seed: number): TWinReason => {
  const rng = GameBuilder.buildRng({ seed });
  let state = GameCreator.create({
    seats: GameBuilder.buildSeats({ count }),
    optionalRoles: RoleSetup.getDefaultRoles({ playerCount: count }),
    rng,
  });

  for (let step = 0; step < MAX_STEPS && state.phase !== Phases.FINISHED; step += 1) {
    state = GameEngine.reduce({ state, action: getAction(state, rng) });
  }

  if (state.phase !== Phases.FINISHED) {
    throw ApplicationError.getError({ message: `still in ${state.phase}` });
  }

  return state.reason;
};

describe('random games', () => {
  test.each([5, 6, 7, 8, 9, 10])('%i players always reach one winner', (count) => {
    const reasons = new Set<TWinReason>();

    for (let seed = 1; seed <= GAMES; seed += 1) {
      try {
        reasons.add(playGame(count, seed));
      } catch (error) {
        throw ApplicationError.getError({
          message: `[whole-game] ${count} players, seed ${seed}: ${String(error)}`,
        });
      }
    }

    expect([...reasons].sort()).toEqual(WinReasons.values().sort());
  });
});
