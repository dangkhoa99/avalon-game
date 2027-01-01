import { useCallback, useEffect, useRef } from 'react';

/** Milliseconds. */
export class PressWait {
  /** As long as a screen takes to come in. */
  static readonly SETTLE = 240;

  /** Longer than the gap of a slow double tap. */
  static readonly GUARD = 500;
}

/** Says whether the component has been up for `milliseconds`. */
export const useSettled = (opts: { milliseconds: number }): (() => boolean) => {
  const shownAt = useRef(Number.POSITIVE_INFINITY);
  const { milliseconds } = opts;

  useEffect(() => {
    shownAt.current = performance.now();
  }, []);

  return useCallback(() => {
    return performance.now() - shownAt.current >= milliseconds;
  }, [milliseconds]);
};

/**
 * For a button that appears where a finger may already be, or where a double tap lands: a press
 * that begins too soon after the button showed up does nothing, by pointer or by key. A held key
 * does not repeat onto it.
 *
 * `isQuick` is for a button players press often and whose early press loses nothing: it only
 * waits for the screen to settle, and takes a key at once.
 */
export const useFreshPress = (opts: {
  onPress: (press: { byKeyboard: boolean }) => void;
  isQuick?: boolean;
}) => {
  /** Whether the press under way began late enough; `null` without a press. */
  const isArmed = useRef<boolean | null>(null);
  const isSettled = useSettled({ milliseconds: opts.isQuick ? PressWait.SETTLE : PressWait.GUARD });

  useEffect(() => {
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

      if (!opts.isQuick) {
        isArmed.current = isSettled();
      }
    },
    onClick: (event: React.MouseEvent) => {
      // A click from the keyboard or a screen reader has no pointer press before it.
      const isFromPointer = event.detail !== 0;
      const isTaken = isFromPointer
        ? isArmed.current === true
        : opts.isQuick === true || (isArmed.current ?? isSettled());

      isArmed.current = null;

      if (isTaken) {
        opts.onPress({ byKeyboard: !isFromPointer });
      }
    },
  };
};
