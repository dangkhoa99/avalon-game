import { Phases, Roles } from '@/constants';
import { type TGameState } from './types';

export class AssassinationRules {
  /** Any other player, evil ones included: refusing an evil name would give Oberon away. */
  static canName(opts: { state: TGameState; playerId: string }): boolean {
    return (
      opts.state.phase === Phases.ASSASSINATION &&
      opts.state.players.some((player) => {
        return player.id === opts.playerId && player.role !== Roles.ASSASSIN;
      })
    );
  }
}
