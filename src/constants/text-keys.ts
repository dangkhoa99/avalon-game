import { type TWinReason, WinReasons } from './game';
import { Roles, type TRole } from './roles';
import { Sides, type TSide } from './sides';

/** Text keys of the raw values: a code such as `MERLIN` is never shown. */
export class RoleKeys {
  static readonly NAME: Record<TRole, string> = {
    [Roles.MERLIN]: 'play.roles.merlin',
    [Roles.PERCIVAL]: 'play.roles.percival',
    [Roles.SERVANT]: 'play.roles.servant',
    [Roles.ASSASSIN]: 'play.roles.assassin',
    [Roles.MORGANA]: 'play.roles.morgana',
    [Roles.MORDRED]: 'play.roles.mordred',
    [Roles.OBERON]: 'play.roles.oberon',
    [Roles.MINION]: 'play.roles.minion',
  };

  static readonly RULE: Record<TRole, string> = {
    [Roles.MERLIN]: 'rules.roles.merlin',
    [Roles.PERCIVAL]: 'rules.roles.percival',
    [Roles.SERVANT]: 'rules.roles.servant',
    [Roles.ASSASSIN]: 'rules.roles.assassin',
    [Roles.MORGANA]: 'rules.roles.morgana',
    [Roles.MORDRED]: 'rules.roles.mordred',
    [Roles.OBERON]: 'rules.roles.oberon',
    [Roles.MINION]: 'rules.roles.minion',
  };
}

export class SideKeys {
  static readonly SIDE_NAME: Record<TSide, string> = {
    [Sides.GOOD]: 'play.end.goodSide',
    [Sides.EVIL]: 'play.end.evilSide',
  };

  static readonly SHORT_NAME: Record<TSide, string> = {
    [Sides.GOOD]: 'side.good',
    [Sides.EVIL]: 'side.evil',
  };

  static readonly WINS: Record<TSide, string> = {
    [Sides.GOOD]: 'play.end.good',
    [Sides.EVIL]: 'play.end.evil',
  };

  static readonly WIN_RULE: Record<TSide, string> = {
    [Sides.GOOD]: 'rules.win.good',
    [Sides.EVIL]: 'rules.win.evil',
  };
}

export class WinReasonKeys {
  static readonly REASON: Record<TWinReason, string> = {
    [WinReasons.FIVE_REJECTIONS]: 'play.end.reason.fiveRejections',
    [WinReasons.THREE_FAILED_QUESTS]: 'play.end.reason.threeFailedQuests',
    [WinReasons.MERLIN_ASSASSINATED]: 'play.end.reason.merlinAssassinated',
    [WinReasons.MERLIN_SURVIVED]: 'play.end.reason.merlinSurvived',
  };
}
