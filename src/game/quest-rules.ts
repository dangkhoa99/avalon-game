import { ApplicationError } from '@/common';
import {
  type IPlayerCountRule,
  Phases,
  PlayerCountRules,
  QuestCards,
  RoleSides,
  Sides,
  type TQuestCard,
} from '@/constants';
import { type IProposal, type IQuestRecord, type TGameState } from './types';

/** Everything here is computed from the history. */
export class QuestRules {
  /** A team needs more than this share of the votes, so a tie rejects. */
  private static readonly HALF = 0.5;

  static getQuestIndex(opts: { state: TGameState }): number {
    return opts.state.quests.length - 1;
  }

  static isApproved(opts: { proposal: IProposal }): boolean {
    const votes = Object.values(opts.proposal.votes);
    const approvals = votes.filter(Boolean);

    return approvals.length > votes.length * this.HALF;
  }

  /** Rejected teams in the current quest. */
  static getRejectedCount(opts: { state: TGameState }): number {
    const proposals = opts.state.quests[this.getQuestIndex(opts)].proposals;

    return proposals.filter((proposal) => {
      return !this.isApproved({ proposal });
    }).length;
  }

  /** The approved team of the current quest, empty while there is none. */
  static getTeam(opts: { state: TGameState }): string[] {
    return this.getApprovedTeam({ quest: opts.state.quests[this.getQuestIndex(opts)] });
  }

  /** Whether this player may play this card now. Good can only play Success. */
  static canPlay(opts: { state: TGameState; playerId: string; card: TQuestCard }): boolean {
    const { state, playerId, card } = opts;
    const player = state.players.find((candidate) => {
      return candidate.id === playerId;
    });

    if (!player || state.phase !== Phases.QUEST || !this.getTeam(opts).includes(playerId)) {
      return false;
    }

    if (Object.hasOwn(state.quests[this.getQuestIndex(opts)].cards, playerId)) {
      return false;
    }

    return card === QuestCards.SUCCESS || RoleSides.BY_ROLE[player.role] === Sides.EVIL;
  }

  /** All the public may know of the cards. `null` until the whole team has played. */
  static getFailCount(opts: { state: TGameState; questIndex: number }): number | null {
    const quest = opts.state.quests[opts.questIndex];

    if (!quest) {
      return null;
    }

    const team = this.getApprovedTeam({ quest });
    const cards = Object.values(quest.cards);

    if (team.length === 0 || cards.length < team.length) {
      return null;
    }

    const fails = cards.filter((card) => {
      return card === QuestCards.FAIL;
    });

    return fails.length;
  }

  /** `null` until the quest is resolved. */
  static isFailed(opts: { state: TGameState; questIndex: number }): boolean | null {
    const failCount = this.getFailCount(opts);

    if (failCount === null) {
      return null;
    }

    return failCount >= this.getPlayerCountRule(opts).failsNeeded[opts.questIndex];
  }

  /** Resolved quests only. */
  static getScore(opts: { state: TGameState }): { succeeded: number; failed: number } {
    const score = { succeeded: 0, failed: 0 };
    const questIndexes = [...opts.state.quests.keys()];

    for (const questIndex of questIndexes) {
      const isFailed = this.isFailed({ state: opts.state, questIndex });

      if (isFailed === null) {
        continue;
      }

      if (isFailed) {
        score.failed += 1;
      } else {
        score.succeeded += 1;
      }
    }

    return score;
  }

  static getTeamSize(opts: { state: TGameState }): number {
    return this.getPlayerCountRule(opts).teamSizes[this.getQuestIndex(opts)];
  }

  private static getApprovedTeam(opts: { quest: IQuestRecord }): string[] {
    const proposal = opts.quest.proposals.at(-1);

    return proposal && this.isApproved({ proposal }) ? [...proposal.team] : [];
  }

  private static getPlayerCountRule(opts: { state: TGameState }): IPlayerCountRule {
    const rule = PlayerCountRules.BY_PLAYER_COUNT[opts.state.players.length];

    if (!rule) {
      throw ApplicationError.getError({
        message: '[QuestRules] invalid player count | create the game with GameCreator',
      });
    }

    return rule;
  }
}
