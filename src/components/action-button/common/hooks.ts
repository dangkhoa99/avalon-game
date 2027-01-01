import { useEffect, useRef } from 'react';

/** Milliseconds. */
class PressWait {
  /** As long as a screen takes to come in. */
  static readonly SETTLE = 240;

  /** Longer than the gap of a slow double tap. */
  static readonly GUARD = 500;
}

/**
 * For a button that appears where a finger may already be, or where a double tap lands: it only
 * takes a press that starts on it once the screen has settled. A held key does not repeat onto it.
 * `isGuarded` is for a press that loses a step: it waits longer, and a key has to wait too.
 */
export const useFreshPress = (opts: { onPress: () => void; isGuarded?: boolean }) => {
  const shownAt = useRef(Number.POSITIVE_INFINITY);
  /** Whether the press under way began late enough; `null` without a press. */
  const isArmed = useRef<boolean | null>(null);
  const wait = opts.isGuarded ? PressWait.GUARD : PressWait.SETTLE;

  const isSettled = () => {
    return performance.now() - shownAt.current >= wait;
  };

  useEffect(() => {
    shownAt.current = performance.now();

    return () => {
      isArmed.current = null;
    };
  }, []);

  return {
    onPointerDown: () => {
      isArmed.current = isSettled();
    },
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.repeat) {
        event.preventDefault();

        return;
      }

      if (opts.isGuarded) {
        isArmed.current = isSettled();
      }
    },
    onClick: (event: React.MouseEvent) => {
      // A click from the keyboard or a screen reader has no pointer press before it.
      const isFromPointer = event.detail !== 0;
      const isTaken = isFromPointer
        ? isArmed.current === true
        : !opts.isGuarded || (isArmed.current ?? isSettled());

      isArmed.current = null;

      if (isTaken) {
        opts.onPress();
      }
    },
  };
};
