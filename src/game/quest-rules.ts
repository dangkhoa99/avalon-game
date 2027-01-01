import { ApplicationError } from '@/common';
import { PlayerCountRules } from '@/constants';
import { type IProposal, type TGameState } from './types';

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

  static getTeamSize(opts: { state: TGameState }): number {
    const rule = PlayerCountRules.BY_PLAYER_COUNT[opts.state.players.length];

    if (!rule) {
      throw ApplicationError.getError({
        message: '[QuestRules.getTeamSize] invalid player count | create the game with GameCreator',
      });
    }

    return rule.teamSizes[this.getQuestIndex(opts)];
  }
}
