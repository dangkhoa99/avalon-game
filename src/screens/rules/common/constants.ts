import { Roles, Sides, type TRole, type TSide } from '@/constants';

export class RulesContent {
  static readonly ROLES: Record<TSide, readonly TRole[]> = {
    [Sides.GOOD]: [Roles.MERLIN, Roles.PERCIVAL, Roles.SERVANT],
    [Sides.EVIL]: [Roles.ASSASSIN, Roles.MORGANA, Roles.MORDRED, Roles.OBERON, Roles.MINION],
  };

  static readonly STEPS = ['team', 'vote', 'quest', 'result'] as const;

  static readonly WAYS_TO_LOSE = ['fails', 'rejected', 'assassin'] as const;

  static readonly LADY = ['holder', 'look', 'pass'] as const;

  static readonly TIPS = ['talk', 'votes', 'merlin', 'evil'] as const;
}
