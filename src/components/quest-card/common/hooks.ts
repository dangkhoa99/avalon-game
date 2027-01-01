import { useEffect, useRef, useState } from 'react';

import { type TQuestCard } from '@/constants';
import { HoldInterrupt } from '@/helpers/hold-interrupt';
import { ScreenSize } from '@/helpers/screen-size';

export class HoldTiming {
  static readonly COMMIT = { duration: 500 };

  static readonly REDUCED_EASING = 'steps(4, end)';
}

interface IHold {
  card: TQuestCard;
  /** The pointer id or the key that started it; nothing else may end it. */
  by: number | string;
  timer: ReturnType<typeof setTimeout>;
  stopWatching: () => void;
}

const isHoldKey = (key: string): boolean => {
  return key === ' ' || key === 'Enter';
};

/** One hold at a time; `onPlay` runs when a card was held for the full time. */
export const useCardHold = (opts: {
  onPlay: (card: TQuestCard) => void;
  onEarly: () => void;
  onStart: () => void;
}) => {
  const held = useRef<IHold | null>(null);
  const latest = useRef(opts);
  const [isHolding, setIsHolding] = useState(false);

  useEffect(() => {
    latest.current = opts;
  });

  const end = () => {
    if (held.current) {
      clearTimeout(held.current.timer);
      held.current.stopWatching();
      held.current = null;
      setIsHolding(false);
    }
  };

  const cancel = () => {
    if (held.current) {
      end();
      latest.current.onEarly();
    }
  };

  const isMine = (card: TQuestCard, by: number | string) => {
    return held.current?.card === card && held.current.by === by;
  };

  const start = (card: TQuestCard, by: number | string, element: Element): boolean => {
    if (held.current) {
      return false;
    }

    latest.current.onStart();
    const stopSize = ScreenSize.watch({ element, onChange: cancel });
    const stopOther = HoldInterrupt.watch({ onInterrupt: cancel });
    held.current = {
      card,
      by,
      stopWatching: () => {
        stopSize();
        stopOther();
      },
      timer: setTimeout(() => {
        end();
        latest.current.onPlay(card);
      }, HoldTiming.COMMIT.duration),
    };
    setIsHolding(true);

    return true;
  };

  useEffect(() => {
    const handleLeave = () => {
      cancel();
    };

    // Not every browser focuses a button the mouse presses, so the window is watched too.
    window.addEventListener('blur', handleLeave);
    document.addEventListener('visibilitychange', handleLeave);

    return () => {
      window.removeEventListener('blur', handleLeave);
      document.removeEventListener('visibilitychange', handleLeave);
      clearTimeout(held.current?.timer);
      held.current?.stopWatching();
      held.current = null;
    };
  }, []);

  const getHandlers = (card: TQuestCard) => {
    const letGo = (event: React.PointerEvent) => {
      if (isMine(card, event.pointerId)) {
        cancel();
      }
    };

    return {
      onPointerDown: (event: React.PointerEvent<HTMLButtonElement>) => {
        if (event.button === 0 && start(card, event.pointerId, event.currentTarget)) {
          event.currentTarget.setPointerCapture?.(event.pointerId);
        }
      },
      onPointerUp: letGo,
      onPointerCancel: letGo,
      onLostPointerCapture: (event: React.PointerEvent) => {
        if (event.target === event.currentTarget) {
          letGo(event);
        }
      },
      onPointerMove: (event: React.PointerEvent<HTMLButtonElement>) => {
        const box = event.currentTarget.getBoundingClientRect();
        const isOutside =
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom;

        if (isOutside) {
          letGo(event);
        }
      },
      onKeyDown: (event: React.KeyboardEvent) => {
        if (isHoldKey(event.key)) {
          event.preventDefault();

          if (!event.repeat) {
            start(card, event.key, event.currentTarget);
          }
        }
      },
      onKeyUp: (event: React.KeyboardEvent) => {
        if (isMine(card, event.key)) {
          cancel();
        }
      },
      // A second finger on the other card also blurs this one: then only a lost window counts.
      onBlur: () => {
        const hold = held.current;

        if (hold?.card === card && (typeof hold.by === 'string' || !document.hasFocus())) {
          cancel();
        }
      },
      onContextMenu: (event: React.MouseEvent) => {
        event.preventDefault();
      },
    };
  };

  return { isHolding, getHandlers };
};
