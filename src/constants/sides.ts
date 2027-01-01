import { ConstClass, type TConstValue } from '@/common';

export class Sides extends ConstClass {
  static readonly GOOD = 'GOOD';
  static readonly EVIL = 'EVIL';
}

export type TSide = TConstValue<typeof Sides>;
