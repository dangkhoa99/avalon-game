import { MotionEasing } from '@/constants';

export class PillMotion {
  /** A press that moves less than this is a tap. */
  static readonly DRAG_FROM = 6;

  static readonly PRESS_INSET = 3;

  static readonly PRESS = { duration: 0.12 };

  static readonly GLIDE = { duration: 0.16 };

  static readonly SLIDE = { duration: 0.26, ease: MotionEasing.OUT };
}
