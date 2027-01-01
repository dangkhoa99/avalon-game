import { Phases } from '@/constants';
import { EngineRules } from './engine-rules';
import { type TGameState } from './types';

export class LadyRules {
  /** Who holds the Lady of the Lake, `null` when she is not in play. */
  static getHolderId(opts: { state: TGameState }): string | null {
    const { lady } = opts.state;

    if (!lady) {
      return null;
    }

    return lady.uses.at(-1)?.targetId ?? lady.firstHolderId;
  }

  /** Anyone who has never held her, which also rules out the holder. */
  static canName(opts: { state: TGameState; playerId: string }): boolean {
    const { state, playerId } = opts;
    const { lady } = state;

    if (!lady || state.phase !== Phases.LADY || !EngineRules.isSeated(opts)) {
      return false;
    }

    return (
      playerId !== lady.firstHolderId &&
      lady.uses.every((use) => {
        return use.targetId !== playerId;
      })
    );
  }
}
