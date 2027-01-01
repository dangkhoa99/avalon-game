import React, { useEffect, useRef, useState } from 'react';

import { cn } from '@/helpers/class-name';
import { ArrowUp } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { type IScrollMemory, ScrollReveal } from '../common/reveal';

/** The button of a long scroll area: it shows only while the reader scrolls up. */
export const Root: React.FC<{ target: React.RefObject<HTMLElement | null> }> = ({ target }) => {
  const { t } = useTranslation();
  const isCalm = useReducedMotion();
  const memory = useRef<IScrollMemory>({ top: 0, isShown: false, isLocked: false });
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    const element = target.current;

    const handleScroll = () => {
      if (element) {
        memory.current = ScrollReveal.next({ memory: memory.current, top: element.scrollTop });
        setIsShown(memory.current.isShown);
      }
    };

    memory.current = { top: element?.scrollTop ?? 0, isShown: false, isLocked: false };
    element?.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      element?.removeEventListener('scroll', handleScroll);
    };
  }, [target]);

  const handleClick = () => {
    memory.current = { ...memory.current, isShown: false, isLocked: true };
    setIsShown(false);
    target.current?.focus({ preventScroll: true });
    target.current?.scrollTo({ top: 0, behavior: isCalm ? 'instant' : 'smooth' });
  };

  return (
    <button
      type="button"
      aria-label={t('common.toTop')}
      onClick={handleClick}
      className={cn(
        'absolute right-0.5 bottom-2.5 z-10 grid size-12 place-items-center rounded-full',
        'bg-foreground text-background',
        'transition-[opacity,transform,visibility] duration-200 motion-reduce:transform-none',
        isShown ? 'visible opacity-100' : 'invisible translate-y-2 opacity-0',
      )}
    >
      <ArrowUp aria-hidden="true" className="size-6" />
    </button>
  );
};
