import { ApplicationError } from '@/common';
import { Phases, QuestCards, Roles } from '@/constants';
import { AssassinationRules, PlayerKnowledge, QuestRules } from '@/game';
import { describe, expect, test } from 'bun:test';
import { GamePlay } from '../helpers/game-play';

const atTeam = () => {
  return GamePlay.revealAll({ state: GamePlay.create({ count: 5 }) });
};

describe('who may be named by the Assassin', () => {
  test('anyone but the Assassin, during the assassination only', () => {
    const state = GamePlay.playQuests({ state: atTeam(), fails: [0, 0, 0] });
    const assassin = GamePlay.getId({ state, role: Roles.ASSASSIN });
    const merlin = GamePlay.getId({ state, role: Roles.MERLIN });
    const nameable = state.players.filter((player) => {
      return AssassinationRules.canName({ state, playerId: player.id });
    });

    expect(nameable).toHaveLength(4);
    expect(AssassinationRules.canName({ state, playerId: assassin })).toBe(false);
    expect(AssassinationRules.canName({ state, playerId: 'nobody' })).toBe(false);
    expect(AssassinationRules.canName({ state: atTeam(), playerId: merlin })).toBe(false);
  });
});

describe('the end screen', () => {
  test('shows every role and the card of each player on each quest', () => {
    const state = GamePlay.playQuests({ state: atTeam(), fails: [1, 1, 1] });
    const reveal = PlayerKnowledge.resolveEnd({ state });

    expect(
      reveal.map((entry) => {
        return [entry.playerId, entry.role];
      }),
    ).toEqual(
      state.players.map((player) => {
        return [player.id, player.role];
      }),
    );

    for (const questIndex of [0, 1, 2]) {
      const cards = reveal.map((entry) => {
        return entry.cards[questIndex];
      });
      const played = cards.filter((card) => {
        return card !== null;
      });
      const fails = cards.filter((card) => {
        return card === QuestCards.FAIL;
      });

      expect(played).toHaveLength([2, 3, 2][questIndex]);
      expect(fails).toHaveLength(1);
      expect(QuestRules.getFailCount({ state, questIndex })).toBe(1);
    }
  });

  test('after five rejections nobody has a card', () => {
    let state = atTeam();

    for (let rejection = 1; rejection <= 5; rejection += 1) {
      state = GamePlay.vote({ state: GamePlay.propose({ state }), approvals: 0 });
    }

    expect(state.phase).toBe(Phases.FINISHED);
    expect(
      PlayerKnowledge.resolveEnd({ state }).map((entry) => {
        return entry.cards;
      }),
    ).toEqual([[null], [null], [null], [null], [null]]);
  });

  test('is refused in every other phase', () => {
    const team = atTeam();
    const states = [
      GamePlay.create({ count: 5 }),
      team,
      GamePlay.propose({ state: team }),
      GamePlay.startQuest({ state: team, fails: 0 }),
      GamePlay.playQuest({ state: team, fails: 0 }),
      GamePlay.playQuests({ state: team, fails: [0, 0, 0] }),
      GamePlay.playQuests({
        state: GamePlay.revealAll({ state: GamePlay.create({ count: 5, hasLady: true }) }),
        fails: [0, 1],
      }),
    ];

    for (const state of states) {
      expect(() => {
        return PlayerKnowledge.resolveEnd({ state });
      }).toThrow(ApplicationError);
    }
  });
});
