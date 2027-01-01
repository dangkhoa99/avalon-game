import { useEffect, useRef, useState } from 'react';

import { HoldInterrupt } from '@/helpers/hold-interrupt';
import { ScreenSize } from '@/helpers/screen-size';
import { flushSync } from 'react-dom';

/** A finger may drift this far off the button before the secret is covered. */
const REACH = 12;

const isHoldKey = (key: string): boolean => {
  return key === ' ' || key === 'Enter';
};

/**
 * Held while a finger or a key is on the button. Anything else covers at once: covering by
 * mistake is harmless, showing by mistake is not.
 */
export const useHold = (opts: { secretId: string }) => {
  // The secret a hold opened: when the screen moves to another one, it is closed at once.
  const [heldId, setHeldId] = useState('');
  const [lookedId, setLookedId] = useState('');
  const isHeld = heldId === opts.secretId;
  /** Set from the first release, for the empty panel that fades away. */
  const [hasCovered, setHasCovered] = useState(false);

  const stopWatching = useRef(() => {});

  const hide = () => {
    stopWatching.current();
    flushSync(() => {
      setHeldId('');
      setHasCovered(true);
    });
  };

  const open = (element: Element) => {
    stopWatching.current();
    const stopSize = ScreenSize.watch({ element, onChange: hide });
    const stopOther = HoldInterrupt.watch({ onInterrupt: hide });

    stopWatching.current = () => {
      stopSize();
      stopOther();
    };

    setHeldId(opts.secretId);
    setLookedId(opts.secretId);
  };

  // The secret leaves the DOM inside the event handler itself.
  const cover = () => {
    stopWatching.current();

    if (isHeld) {
      hide();
    }
  };

  useEffect(() => {
    const handleLeave = () => {
      stopWatching.current();
      flushSync(() => {
        setHeldId('');
      });
    };

    window.addEventListener('blur', handleLeave);
    document.addEventListener('visibilitychange', handleLeave);

    return () => {
      stopWatching.current();
      window.removeEventListener('blur', handleLeave);
      document.removeEventListener('visibilitychange', handleLeave);
    };
  }, []);

  const handlers = {
    onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => {
      if (event.button === 0) {
        event.currentTarget.setPointerCapture?.(event.pointerId);
        open(event.currentTarget);
      }
    },
    onPointerMove: (event: React.PointerEvent<HTMLButtonElement>) => {
      const box = event.currentTarget.getBoundingClientRect();
      const isInside =
        event.clientX >= box.left - REACH &&
        event.clientX <= box.right + REACH &&
        event.clientY >= box.top - REACH &&
        event.clientY <= box.bottom + REACH;

      if (!isInside) {
        cover();
      }
    },
    onPointerUp: cover,
    onPointerCancel: cover,
    onBlur: cover,
    onLostPointerCapture: (event: React.PointerEvent) => {
      // A finger is first captured by the text inside; that loss bubbles up and is not ours.
      if (event.target === event.currentTarget) {
        cover();
      }
    },
    onKeyDown: (event: React.KeyboardEvent) => {
      if (isHoldKey(event.key)) {
        event.preventDefault();

        if (!event.repeat) {
          open(event.currentTarget);
        }
      }
    },
    onKeyUp: cover,
    onContextMenu: (event: React.MouseEvent) => {
      event.preventDefault();
    },
  };

  return { isHeld, hasCovered, hasLooked: lookedId === opts.secretId, handlers };
};
