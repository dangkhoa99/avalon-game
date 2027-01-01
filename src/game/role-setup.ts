import { ApplicationError } from '@/common';
import {
  OptionalRoles,
  PlayerCountRules,
  Roles,
  RoleSides,
  SetupAdvices,
  SetupProblems,
  Sides,
  type TOptionalRole,
  type TRole,
  type TSetupAdvice,
  type TSetupProblem,
} from '@/constants';

interface ISetup {
  playerCount: number;
  optionalRoles: readonly TOptionalRole[];
}

export class RoleSetup {
  /** The set for a new group: Merlin, the Assassin, Servants and Minions. */
  static readonly BASIC_ROLES: readonly TOptionalRole[] = [];

  /** At this count Percival needs Mordred or Morgana against him. */
  private static readonly SMALLEST_TABLE = 5;

  static getDefaultRoles(opts: { playerCount: number }): readonly TOptionalRole[] {
    return PlayerCountRules.BY_PLAYER_COUNT[opts.playerCount]?.defaultRoles ?? this.BASIC_ROLES;
  }

  static getProblems(opts: ISetup): TSetupProblem[] {
    const rule = PlayerCountRules.BY_PLAYER_COUNT[opts.playerCount];
    const problems: TSetupProblem[] = [];

    if (!rule) {
      problems.push(SetupProblems.PLAYER_COUNT);
    }

    // Good never overflows: at most Merlin and Percival, and there are 3 good places or more.
    if (rule && this.getSpecialEvilRoles(opts).length > rule.evil) {
      problems.push(SetupProblems.TOO_MANY_EVIL_ROLES);
    }

    return problems;
  }

  /** Choices that weaken a role. They are shown to the group and never stop a game. */
  static getAdvice(opts: ISetup): TSetupAdvice[] {
    const selected = new Set<TRole>(opts.optionalRoles);
    const advice: TSetupAdvice[] = [];

    if (selected.has(Roles.MORGANA) && !selected.has(Roles.PERCIVAL)) {
      advice.push(SetupAdvices.MORGANA_WITHOUT_PERCIVAL);
    }

    const isPercivalUnopposed =
      selected.has(Roles.PERCIVAL) && !selected.has(Roles.MORDRED) && !selected.has(Roles.MORGANA);

    if (opts.playerCount === this.SMALLEST_TABLE && isPercivalUnopposed) {
      advice.push(SetupAdvices.PERCIVAL_NEEDS_MORDRED_OR_MORGANA);
    }

    return advice;
  }

  /** One role per player, unshuffled. Throws when the setup has a problem. */
  static getRoles(opts: ISetup): TRole[] {
    const rule = PlayerCountRules.BY_PLAYER_COUNT[opts.playerCount];
    const problems = this.getProblems(opts);

    if (!rule || problems.length > 0) {
      throw ApplicationError.getError({
        message: `[RoleSetup.getRoles] invalid setup: ${problems.join(', ')} | check getProblems first`,
      });
    }

    const good: TRole[] = [Roles.MERLIN];

    if (opts.optionalRoles.includes(OptionalRoles.PERCIVAL)) {
      good.push(Roles.PERCIVAL);
    }

    const evil = this.getSpecialEvilRoles(opts);

    return [
      ...good,
      ...Array.from<TRole>({ length: rule.good - good.length }).fill(Roles.SERVANT),
      ...evil,
      ...Array.from<TRole>({ length: rule.evil - evil.length }).fill(Roles.MINION),
    ];
  }

  private static getSpecialEvilRoles(opts: ISetup): TRole[] {
    const optional = OptionalRoles.values().filter((role) => {
      return RoleSides.BY_ROLE[role] === Sides.EVIL && opts.optionalRoles.includes(role);
    });

    return [Roles.ASSASSIN, ...optional];
  }
}
