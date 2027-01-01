import { ConstClass, type TConstValue } from '@/common';
import { Sides, type TSide } from './sides';

export class Roles extends ConstClass {
  static readonly MERLIN = 'MERLIN';
  static readonly PERCIVAL = 'PERCIVAL';
  static readonly SERVANT = 'SERVANT';
  static readonly ASSASSIN = 'ASSASSIN';
  static readonly MORGANA = 'MORGANA';
  static readonly MORDRED = 'MORDRED';
  static readonly OBERON = 'OBERON';
  static readonly MINION = 'MINION';
}

export type TRole = TConstValue<typeof Roles>;

/** The roles a table may switch on or off. Merlin and the Assassin are always in. */
export class OptionalRoles extends ConstClass {
  static readonly PERCIVAL = Roles.PERCIVAL;
  static readonly MORGANA = Roles.MORGANA;
  static readonly MORDRED = Roles.MORDRED;
  static readonly OBERON = Roles.OBERON;
}

export type TOptionalRole = TConstValue<typeof OptionalRoles>;

export class RoleSides {
  static readonly BY_ROLE: Record<TRole, TSide> = {
    [Roles.MERLIN]: Sides.GOOD,
    [Roles.PERCIVAL]: Sides.GOOD,
    [Roles.SERVANT]: Sides.GOOD,
    [Roles.ASSASSIN]: Sides.EVIL,
    [Roles.MORGANA]: Sides.EVIL,
    [Roles.MORDRED]: Sides.EVIL,
    [Roles.OBERON]: Sides.EVIL,
    [Roles.MINION]: Sides.EVIL,
  };
}
