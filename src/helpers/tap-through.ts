interface IPress {
  pointerId: number;
  x: number;
  y: number;
}

/**
 * A view transition keeps the page from being hit, so a press lands on <html>. Such a press ends
 * the transition at once, and a tap clicks what is under the finger when the page is back.
 */
export class TapThrough {
  /** A press that moves further than this is not a tap. */
  private static readonly SLOP = 10;

  static watch(opts: { transition: ViewTransition }): void {
    const { transition } = opts;

    const handleDown = (event: PointerEvent) => {
      if (event.target === document.documentElement && event.isPrimary && event.button === 0) {
        this.follow({
          transition,
          press: { pointerId: event.pointerId, x: event.clientX, y: event.clientY },
        });
        transition.skipTransition();
      }
    };

    const stop = () => {
      document.removeEventListener('pointerdown', handleDown, true);
    };

    document.addEventListener('pointerdown', handleDown, true);
    transition.finished.then(stop, stop);
  }

  /** Follows one press until its click, or until it turns out not to be a tap. */
  private static follow(opts: { transition: ViewTransition; press: IPress }): void {
    const { transition, press } = opts;
    const controller = new AbortController();
    const listen = { capture: true, signal: controller.signal };

    const giveUp = () => {
      controller.abort();
    };

    const isFar = (event: PointerEvent) => {
      return Math.hypot(event.clientX - press.x, event.clientY - press.y) > this.SLOP;
    };

    document.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerId === press.pointerId && isFar(event)) {
          giveUp();
        }
      },
      listen,
    );
    // A mouse click lands on <html>, where the press began: that one is passed on. After a
    // touch the browser may find the button itself, and then nothing is left to do.
    document.addEventListener(
      'click',
      (event) => {
        giveUp();

        if (event.target === document.documentElement && !isFar(event)) {
          this.click({ transition, x: press.x, y: press.y });
        }
      },
      listen,
    );
    document.addEventListener('pointercancel', giveUp, listen);
    // A second finger.
    document.addEventListener(
      'pointerdown',
      (event) => {
        if (event.pointerId !== press.pointerId) {
          giveUp();
        }
      },
      listen,
    );
  }

  private static click(opts: { transition: ViewTransition; x: number; y: number }): void {
    opts.transition.finished
      .then(() => {
        document.elementFromPoint(opts.x, opts.y)?.closest<HTMLElement>('button, a')?.click();
      })
      .catch(reportError);
  }
}
