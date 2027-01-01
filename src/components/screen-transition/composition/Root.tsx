import React, { useState } from 'react';

import {
  AnimatePresence,
  motion,
  usePresence,
  useReducedMotion,
  type Variants,
} from 'motion/react';
import { ScreenMotion } from '../common/constants';

interface IPageProps {
  variants: Variants;
  direction: number;
  children: React.ReactNode;
}

/** A leaving screen cannot be touched or read. */
const Page: React.FC<IPageProps> = ({ variants, direction, children }) => {
  const [isPresent, safeToRemove] = usePresence();

  return (
    <motion.div
      custom={direction}
      variants={variants}
      initial="enter"
      animate={isPresent ? 'center' : 'exit'}
      onAnimationComplete={(target) => {
        if (target === 'exit') {
          safeToRemove?.();
        }
      }}
      inert={!isPresent}
      aria-hidden={!isPresent}
      className="absolute inset-0"
    >
      {children}
    </motion.div>
  );
};

interface IProps {
  /** A new key is a new screen. */
  screenKey: string;
  isBack: boolean;
  children: React.ReactNode;
}

export const Root: React.FC<IProps> = ({ screenKey, isBack, children }) => {
  const isCalm = useReducedMotion();
  const direction = isBack ? -1 : 1;
  const variants = ScreenMotion.getVariants({ isCalm: isCalm ?? false });
  // A screen that comes back while its last visit is still leaving must be a new one.
  const [visit, setVisit] = useState({ screenKey, serial: 0 });

  if (visit.screenKey !== screenKey) {
    setVisit({ screenKey, serial: visit.serial + 1 });
  }

  return (
    <div className="relative h-dvh overflow-hidden">
      <AnimatePresence initial={false} custom={direction}>
        <Page key={`${visit.screenKey}:${visit.serial}`} variants={variants} direction={direction}>
          {children}
        </Page>
      </AnimatePresence>
    </div>
  );
};
