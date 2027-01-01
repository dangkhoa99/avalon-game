import { ScrollReveal } from '@/components/back-to-top/common/reveal';
import { describe, expect, test } from 'bun:test';

const walk = (tops: number[], start = { top: 0, isLocked: false }) => {
  let memory = { ...start, isShown: false };

  return tops.map((top) => {
    memory = ScrollReveal.next({ memory, top });

    return memory.isShown;
  });
};

describe('back to top', () => {
  test('shows only while scrolling up, never near the top', () => {
    expect(walk([500, 900, 800, 850, 500, 400])).toEqual([false, false, true, false, true, false]);
  });

  test('a move under 8px changes nothing', () => {
    expect(walk([900, 800, 795, 806])).toEqual([false, true, true, true]);
  });

  test('stays hidden while its own tap scrolls up, until the reader scrolls down', () => {
    expect(walk([700, 600, 800, 700], { top: 900, isLocked: true })).toEqual([
      false,
      false,
      false,
      true,
    ]);
  });
});
