import { MotionEasing } from '@/constants';
import { type Variants } from 'motion/react';

export class ScreenMotion {
  static readonly SHIFT = 32;

  static readonly ENTER = { duration: 0.24, ease: MotionEasing.OUT };

  static readonly EXIT = { duration: 0.16 };

  static readonly CALM = { duration: 0.15 };

  /** Forward: the new screen comes from the right, the old one leaves to the left. */
  static getVariants(opts: { isCalm: boolean }): Variants {
    const shift = opts.isCalm ? 0 : this.SHIFT;
    const enter = opts.isCalm ? this.CALM : this.ENTER;
    const exit = opts.isCalm ? this.CALM : this.EXIT;

    return {
      enter: (direction: number) => {
        return { opacity: 0, x: direction * shift };
      },
      center: { opacity: 1, x: 0, transition: enter },
      exit: (direction: number) => {
        return { opacity: 0, x: -direction * shift, transition: exit };
      },
    };
  }
}
