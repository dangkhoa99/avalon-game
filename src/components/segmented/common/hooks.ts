import { useEffect, useLayoutEffect, useRef } from 'react';

import { resize } from 'motion';
import { animate, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { PillMotion } from './constants';
import { type ISpan, PillMath } from './pill-math';

interface IPress {
  pointerId: number;
  startX: number;
  /** The item under the finger when it went down, -1 for none. */
  over: number;
  /** Set once the finger moved far enough. */
  drag: null | {
    left: number;
    spans: ISpan[];
    at: number;
    /** Finger to left edge of the pill. */
    grab: number;
    /** What is left of the glide toward the finger. */
    lag: number;
    want: number;
  };
  release: () => void;
}

const getItems = (box: HTMLElement): HTMLElement[] => {
  return [...box.querySelectorAll<HTMLElement>(':scope > button')];
};

const getSpans = (box: HTMLElement): ISpan[] => {
  return getItems(box).map((item) => {
    return { x: item.offsetLeft, width: item.offsetWidth };
  });
};

/**
 * One pill whose place is two motion values, `x` and `width`; everything else follows them.
 * A tap selects as a plain button does, a drag selects once when it is let go.
 */
export const usePill = (opts: { value: number; onChange: (index: number) => void }) => {
  const { value } = opts;
  const isCalm = useReducedMotion() ?? false;
  const box = useRef<HTMLFieldSetElement>(null);
  const press = useRef<IPress | null>(null);
  const hasDragged = useRef(false);
  const latest = useRef(opts);
  const x = useMotionValue(0);
  const width = useMotionValue(0);
  const inset = useMotionValue(0);
  const opacity = useMotionValue(value < 0 ? 0 : 1);

  useLayoutEffect(() => {
    latest.current = opts;
  });

  const place = (how: { isJump: boolean }) => {
    const element = box.current;
    const index = latest.current.value;

    if (!element || press.current?.drag) {
      return;
    }

    if (index < 0) {
      opacity.set(0);

      return;
    }

    const span = getSpans(element)[index];
    const isJump = how.isJump || isCalm || opacity.get() === 0;

    if (isJump) {
      x.jump(span.x);
      width.jump(span.width);
    } else {
      animate(x, span.x, PillMotion.SLIDE);
      animate(width, span.width, PillMotion.SLIDE);
    }

    animate(opacity, 1, PillMotion.GLIDE);
  };

  // Runs after every render: a new language changes the widths, and the pill follows them.
  const shown = useRef(value);

  useLayoutEffect(() => {
    const isNewValue = shown.current !== value;
    shown.current = value;
    place({ isJump: !isNewValue });
  });

  const placeLatest = useRef(place);

  useLayoutEffect(() => {
    placeLatest.current = place;
  });

  // New fonts or a new phone size: measure again and jump there.
  useEffect(() => {
    const element = box.current;

    const remeasure = () => {
      placeLatest.current({ isJump: true });
    };

    // touch-action leaves vertical panning to the browser; once dragging it must not scroll.
    const handleTouchMove = (event: TouchEvent) => {
      if (press.current?.drag && event.cancelable) {
        event.preventDefault();
      }
    };

    const stop = element ? resize(element, remeasure) : undefined;
    document.fonts?.addEventListener('loadingdone', remeasure);
    element?.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      stop?.();
      document.fonts?.removeEventListener('loadingdone', remeasure);
      element?.removeEventListener('touchmove', handleTouchMove);
      press.current?.release();
    };
  }, []);

  const follow = () => {
    const drag = press.current?.drag;

    if (!drag) {
      return;
    }

    drag.want = PillMath.clamp({ spans: drag.spans, x: drag.at - drag.grab });
    const next = PillMath.clamp({ spans: drag.spans, x: drag.want + drag.lag });
    x.jump(next);
    width.jump(PillMath.getWidth({ spans: drag.spans, x: next }));
  };

  /** Ends the press. `index` is the item dropped on, -1 to go back. */
  const finish = (drop: { index: number }) => {
    const current = press.current;

    if (!current) {
      return;
    }

    press.current = null;
    current.release();
    animate(inset, 0, PillMotion.PRESS);

    if (!current.drag) {
      return;
    }

    hasDragged.current = true;

    if (box.current?.hasPointerCapture?.(current.pointerId)) {
      box.current.releasePointerCapture(current.pointerId);
    }

    if (drop.index >= 0 && drop.index !== latest.current.value) {
      latest.current.onChange(drop.index);

      return;
    }

    place({ isJump: false });
  };

  const startDrag = (current: IPress, element: HTMLFieldSetElement, clientX: number) => {
    const spans = getSpans(element);
    const left = element.getBoundingClientRect().left + element.clientLeft;
    const at = clientX - left;
    const start = current.startX - left;
    const from = x.get();
    const isSet = latest.current.value >= 0;
    const isOnPill = isSet && start >= from && start <= from + width.get();
    const over = spans[Math.max(0, current.over)];
    const grab = isOnPill ? start - from : PillMath.getMiddle({ x: 0, width: over.width });
    const gap = from - PillMath.clamp({ spans, x: at - grab });
    const lag = !isSet || isOnPill || isCalm ? 0 : gap;

    current.drag = {
      left,
      spans,
      at,
      grab,
      lag: Math.sign(lag) * Math.sqrt(Math.abs(lag)),
      want: 0,
    };
    x.stop();
    width.stop();
    opacity.jump(1);
    animate(inset, PillMotion.PRESS_INSET, PillMotion.PRESS);
    element.setPointerCapture?.(current.pointerId);

    const drag = current.drag;

    if (drag.lag !== 0) {
      animate(drag.lag, 0, {
        ...PillMotion.GLIDE,
        ease: 'easeOut',
        onUpdate: (rest) => {
          drag.lag = rest;
          follow();
        },
      });
    }
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLFieldSetElement>) => {
    if (press.current || event.button !== 0 || !event.isPrimary) {
      return;
    }

    const element = event.currentTarget;
    const over = getItems(element).findIndex((item) => {
      return event.target instanceof Node && item.contains(event.target);
    });

    // A second finger anywhere, or Escape, ends the drag.
    const handleSecond = (other: PointerEvent) => {
      if (other.pointerId !== press.current?.pointerId) {
        finish({ index: -1 });
      }
    };

    const handleKey = (key: KeyboardEvent) => {
      if (key.key === 'Escape') {
        key.preventDefault();
        finish({ index: -1 });
      }
    };

    hasDragged.current = false;
    press.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      over,
      drag: null,
      release: () => {
        document.removeEventListener('pointerdown', handleSecond, true);
        document.removeEventListener('keydown', handleKey, true);
      },
    };
    document.addEventListener('pointerdown', handleSecond, true);
    document.addEventListener('keydown', handleKey, true);

    if (latest.current.value >= 0) {
      animate(inset, PillMotion.PRESS_INSET, PillMotion.PRESS);
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLFieldSetElement>) => {
    const current = press.current;

    if (!current || event.pointerId !== current.pointerId) {
      return;
    }

    if (current.drag) {
      current.drag.at = event.clientX - current.drag.left;
    } else if (Math.abs(event.clientX - current.startX) < PillMotion.DRAG_FROM) {
      return;
    } else {
      startDrag(current, event.currentTarget, event.clientX);
    }

    follow();
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLFieldSetElement>) => {
    const current = press.current;

    if (!current || event.pointerId !== current.pointerId) {
      return;
    }

    const { drag } = current;

    if (!drag) {
      finish({ index: -1 });

      return;
    }

    drag.at = event.clientX - drag.left;
    drag.lag = 0;
    follow();
    const center = PillMath.getMiddle({
      x: drag.want,
      width: PillMath.getWidth({ spans: drag.spans, x: drag.want }),
    });
    finish({ index: PillMath.getNearest({ spans: drag.spans, center }) });
  };

  const handleCancel = (event: React.PointerEvent<HTMLFieldSetElement>) => {
    // A finger is first captured by the label under it; only losing the box's own capture counts.
    const isOwn = event.type !== 'lostpointercapture' || event.target === event.currentTarget;

    if (isOwn && event.pointerId === press.current?.pointerId) {
      finish({ index: -1 });
    }
  };

  /** The click that follows a drag must not select a second time. */
  const handleClickCapture = (event: React.MouseEvent) => {
    if (hasDragged.current && event.detail !== 0) {
      hasDragged.current = false;
      event.stopPropagation();
      event.preventDefault();
    }
  };

  const pillX = useTransform(() => {
    return x.get() + inset.get();
  });
  const pillWidth = useTransform(() => {
    return Math.max(0, width.get() - inset.get() - inset.get());
  });
  const clipPath = useTransform(() => {
    const edge = inset.get();

    return `inset(${edge}px calc(100% - ${x.get() + width.get() - edge}px) ${edge}px ${x.get() + edge}px round 22px)`;
  });

  return {
    box,
    pill: { x: pillX, width: pillWidth, top: inset, bottom: inset, opacity },
    over: { clipPath, opacity },
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handleCancel,
      onLostPointerCapture: handleCancel,
      onClickCapture: handleClickCapture,
    },
  };
};
