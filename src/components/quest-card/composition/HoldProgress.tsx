import React, { useEffect, useRef } from 'react';

import { useReducedMotion } from 'motion/react';
import { HoldTiming } from '../common/hooks';

/** Grows from its middle, so it points at neither card. */
export const HoldProgress: React.FC<{ isRunning: boolean }> = ({ isRunning }) => {
  const line = useRef<HTMLSpanElement>(null);
  const isCalm = useReducedMotion();

  useEffect(() => {
    // Not a CSS animation: reduced motion must keep the same half second.
    const run = isRunning
      ? line.current?.animate?.([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], {
          ...HoldTiming.COMMIT,
          fill: 'forwards',
          easing: isCalm ? HoldTiming.REDUCED_EASING : 'linear',
        })
      : undefined;

    return () => {
      run?.cancel();
    };
  }, [isRunning, isCalm]);

  return (
    <div aria-hidden="true" className="h-1.5 flex-none overflow-hidden rounded-sm bg-muted">
      <span ref={line} className="block h-full scale-x-0 bg-primary" />
    </div>
  );
};
