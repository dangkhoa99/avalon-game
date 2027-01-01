import { useEffect, useState } from 'react';

import { resize } from 'motion';

/** True while the scroll area still hides something below its bottom edge. */
export const useMoreBelow = (opts: { target: React.RefObject<HTMLElement | null> }): boolean => {
  const { target } = opts;
  const [hasMore, setHasMore] = useState(false);

  // Every render measures again: new rows or texts are what change the height.
  useEffect(() => {
    const element = target.current;

    const measure = () => {
      if (element) {
        setHasMore(element.scrollTop + element.clientHeight < element.scrollHeight - 1);
      }
    };

    const stop = element ? resize(element, measure) : undefined;
    document.fonts?.addEventListener('loadingdone', measure);
    element?.addEventListener('scroll', measure, { passive: true });
    measure();

    return () => {
      stop?.();
      document.fonts?.removeEventListener('loadingdone', measure);
      element?.removeEventListener('scroll', measure);
    };
  });

  return hasMore;
};
