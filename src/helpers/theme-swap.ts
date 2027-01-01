import { Themes, type TTheme } from '@/constants';
import { flushSync } from 'react-dom';
import { ThemePaint } from './theme-paint';

export class ThemeSwap {
  static readonly TIMING = { duration: 500, easing: 'cubic-bezier(.5,0,.2,1)' };

  private static readonly HALF = 0.5;

  private static running: ViewTransition | null = null;
  private static spot: DOMRect | null = null;
  private static retry: (() => void) | null = null;

  /**
   * Switches the theme with a circle from the button: the new dark grows out of it, the old dark
   * shrinks into it. `apply` must change the theme synchronously.
   */
  static run(opts: { button: HTMLElement; theme: TTheme; apply: () => void }): void {
    const { button, theme } = opts;
    const root = document.documentElement;

    const change = () => {
      flushSync(opts.apply);
      ThemePaint.apply({ theme });
    };

    this.running?.skipTransition();

    const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isCalm || !('startViewTransition' in document)) {
      change();

      return;
    }

    const box = button.getBoundingClientRect();
    const x = box.left + box.width * this.HALF;
    const y = box.top + box.height * this.HALF;
    const far = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    root.dataset.swappingTheme = theme;

    const transition = document.startViewTransition(change);
    this.running = transition;
    this.watch({ box, button });

    const isDark = theme === Themes.DARK;
    const circles = [`circle(0px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`];

    transition.ready
      .then(() => {
        root.animate(
          { clipPath: isDark ? circles : circles.toReversed() },
          {
            ...this.TIMING,
            fill: 'forwards',
            pseudoElement: `::view-transition-${isDark ? 'new' : 'old'}(root)`,
          },
        );
      })
      // A skipped transition rejects `ready`: the theme is already applied.
      .catch((error: unknown) => {
        // A skipped transition is expected: a second tap replaced it.
        if (!(error instanceof DOMException && error.name === 'AbortError')) {
          reportError(error);
        }
      });

    transition.finished
      .finally(() => {
        if (this.running === transition) {
          this.running = null;
          this.spot = null;
          delete root.dataset.swappingTheme;
        }
      })
      .catch(reportError);
  }

  /** While the circle runs, taps land on <html>: one on the button's place still counts. */
  private static watch(opts: { box: DOMRect; button: HTMLElement }): void {
    this.spot = opts.box;

    if (this.retry) {
      document.removeEventListener('click', this.retry, true);
    }

    const handleClick = (event?: Event) => {
      const { spot } = this;

      if (!(event instanceof MouseEvent) || !spot || event.target !== document.documentElement) {
        return;
      }

      const isInside =
        event.clientX >= spot.left &&
        event.clientX <= spot.right &&
        event.clientY >= spot.top &&
        event.clientY <= spot.bottom;

      if (isInside) {
        opts.button.click();
      }
    };

    this.retry = handleClick;
    document.addEventListener('click', handleClick, true);
  }
}
