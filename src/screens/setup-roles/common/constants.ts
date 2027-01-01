import {
  OptionalRoles,
  Roles,
  SetupAdvices,
  SetupProblems,
  type TOptionalRole,
  type TSetupAdvice,
  type TSetupProblem,
} from '@/constants';

export class RoleForm {
  static readonly ABOUT: Record<TOptionalRole, string> = {
    [OptionalRoles.PERCIVAL]: 'setup.roles.about.percival',
    [OptionalRoles.MORGANA]: 'setup.roles.about.morgana',
    [OptionalRoles.MORDRED]: 'setup.roles.about.mordred',
    [OptionalRoles.OBERON]: 'setup.roles.about.oberon',
  };

  static readonly PROBLEMS: Record<TSetupProblem, string> = {
    [SetupProblems.PLAYER_COUNT]: 'setup.errors.playerCount',
    [SetupProblems.TOO_MANY_EVIL_ROLES]: 'setup.errors.tooManyEvil',
  };

  static readonly ADVICES: Record<TSetupAdvice, string> = {
    [SetupAdvices.MORGANA_WITHOUT_PERCIVAL]: 'setup.advice.morganaWithoutPercival',
    [SetupAdvices.PERCIVAL_NEEDS_MORDRED_OR_MORGANA]: 'setup.advice.percivalNeedsEvil',
  };

  /** These are counted on the summary line instead of being listed one by one. */
  static readonly COUNTED: readonly string[] = [Roles.SERVANT, Roles.MINION];
}
