import { useEffect } from 'react';

/**
 * Keeps the row of the focused name inside the list. The phone keyboard takes half the screen
 * after the focus, so a new size counts as much as a new focus. Only the list is scrolled:
 * `scrollIntoView` would also move the screen while it slides in.
 */
export const useNameInView = (opts: { list: React.RefObject<HTMLElement | null> }): void => {
  const { list } = opts;

  useEffect(() => {
    const element = list.current;

    const reveal = () => {
      const focused = document.activeElement;
      const row =
        focused instanceof HTMLInputElement && element?.contains(focused)
          ? focused.closest('[data-seat]')
          : null;

      if (!element || !row) {
        return;
      }

      const view = element.getBoundingClientRect();
      const box = row.getBoundingClientRect();
      const below = box.bottom - view.bottom;
      const above = box.top - view.top;

      if (above < 0) {
        element.scrollTop += above;
      } else if (below > 0) {
        element.scrollTop += Math.min(below, above);
      }
    };

    element?.addEventListener('focusin', reveal);
    window.addEventListener('resize', reveal);
    // The entry focus comes before this listens.
    reveal();

    return () => {
      element?.removeEventListener('focusin', reveal);
      window.removeEventListener('resize', reveal);
    };
  }, [list]);
};
