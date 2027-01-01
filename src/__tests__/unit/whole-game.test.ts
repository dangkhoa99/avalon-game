import { ApplicationError } from '@/common';
import {
  ActionTypes,
  Phases,
  QuestCards,
  type TQuestCard,
  type TWinReason,
  WinReasons,
} from '@/constants';
import {
  AssassinationRules,
  GameCreator,
  GameEngine,
  LadyRules,
  QuestRules,
  RoleSetup,
  Shuffle,
  type TGameAction,
  type TGameState,
} from '@/game';
import { describe, expect, test } from 'bun:test';
import { GameBuilder } from '../helpers/game';

const GAMES = 1000;

/**
 * The longest game: 10 reveals; 5 quests, each with 5 proposals and 5 votes, up to 5 cards and
 * one continue; the Lady 3 times, named then left; 1 assassination.
 */
const MAX_STEPS = 10 + 5 * (5 * 2 + 5 + 1) + 3 * 2 + 1;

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
    case Phases.LADY: {
      const targets = getIds(state).filter((playerId) => {
        return LadyRules.canName({ state, playerId });
      });

      return { type: ActionTypes.USE_LADY, playerId: pick(targets, rng) };
    }
    case Phases.LADY_RESULT: {
      return { type: ActionTypes.CONTINUE };
    }
    case Phases.ASSASSINATION: {
      const targets = getIds(state).filter((playerId) => {
        return AssassinationRules.canName({ state, playerId });
      });

      return { type: ActionTypes.ASSASSINATE, playerId: pick(targets, rng) };
    }
    default: {
      throw ApplicationError.getError({ message: '[whole-game] the game is over' });
    }
  }
};

const playGame = (opts: { count: number; seed: number; hasLady: boolean }) => {
  const rng = GameBuilder.buildRng({ seed: opts.seed });
  let state = GameCreator.create({
    seats: GameBuilder.buildSeats({ count: opts.count }),
    optionalRoles: RoleSetup.getDefaultRoles({ playerCount: opts.count }),
    hasLady: opts.hasLady,
    rng,
  });

  for (let step = 0; step < MAX_STEPS && state.phase !== Phases.FINISHED; step += 1) {
    state = GameEngine.reduce({ state, action: getAction(state, rng) });
  }

  if (state.phase !== Phases.FINISHED) {
    throw ApplicationError.getError({ message: `still in ${state.phase}` });
  }

  return { reason: state.reason, ladyUses: state.lady?.uses.length ?? 0 };
};

const TABLES = [5, 6, 7, 8, 9, 10].flatMap((count): [number, boolean][] => {
  return [
    [count, false],
    [count, true],
  ];
});

describe('random games', () => {
  test.each(TABLES)('%i players, Lady %p, always reach one winner', (count, hasLady) => {
    const reasons = new Set<TWinReason>();
    let mostUses = 0;

    for (let seed = 1; seed <= GAMES; seed += 1) {
      try {
        const game = playGame({ count, seed, hasLady });

        reasons.add(game.reason);
        mostUses = Math.max(mostUses, game.ladyUses);
      } catch (error) {
        throw ApplicationError.getError({
          message: `[whole-game] ${count} players, Lady ${hasLady}, seed ${seed}: ${String(error)}`,
        });
      }
    }

    expect([...reasons].sort()).toEqual(WinReasons.values().sort());
    expect(mostUses).toBe(hasLady ? 3 : 0);
  });
});
