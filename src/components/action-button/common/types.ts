import { ConstClass, type TConstValue } from '@/common';

export class ButtonLooks extends ConstClass {
  static readonly DEFAULT = 'default';

  static readonly OUTLINE = 'outline';

  static readonly DESTRUCTIVE = 'destructive';
}

export type TButtonLook = TConstValue<typeof ButtonLooks>;
