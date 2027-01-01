import { useEffect, useRef } from 'react';

/** As long as a screen takes to come in. */
const SETTLE = { milliseconds: 240 };

/**
 * For a button that appears where a finger may already be, or where a double tap lands: it only
 * takes a press that starts on it once the screen has settled. A held key does not repeat onto it.
 */
export const useFreshPress = (opts: { onPress: () => void }) => {
  const shownAt = useRef(Number.POSITIVE_INFINITY);
  const isArmed = useRef(false);

  useEffect(() => {
    shownAt.current = performance.now();

    return () => {
      isArmed.current = false;
    };
  }, []);

  return {
    onPointerDown: () => {
      isArmed.current = performance.now() - shownAt.current >= SETTLE.milliseconds;
    },
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.repeat) {
        event.preventDefault();
      }
    },
    onClick: (event: React.MouseEvent) => {
      // A click from the keyboard or a screen reader has no press before it.
      if (event.detail === 0 || isArmed.current) {
        opts.onPress();
      }

      isArmed.current = false;
    },
  };
};
