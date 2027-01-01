import { fireEvent } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { getName, openApp, resetApp, seatNames } from '../helpers/app';

/** happy-dom has no layout: rows are 56px apart inside a list that shows `view.height`. */
const ROW = 56;

const view = { height: 120 };

const realRect = Element.prototype.getBoundingClientRect;

const getList = () => {
  return getName(1).closest<HTMLElement>('.scroller');
};

beforeEach(async () => {
  await resetApp();
  view.height = 120;

  Element.prototype.getBoundingClientRect = function getBoundingClientRect(this: Element) {
    if (this.classList.contains('scroller')) {
      return new DOMRect(0, 0, 360, view.height);
    }

    const seat = this.getAttribute('data-seat');
    const rows = [...document.querySelectorAll('[data-seat]')];

    if (seat) {
      const top = rows.indexOf(this) * ROW - (getList()?.scrollTop ?? 0);

      return new DOMRect(0, top, 360, ROW);
    }

    return new DOMRect();
  };
});

afterEach(() => {
  Element.prototype.getBoundingClientRect = realRect;
});

describe('the focused name in a low list', () => {
  test('a name below the list is scrolled up into it, one above it back down', () => {
    seatNames({ count: 10 });
    openApp({ path: '/setup' });

    getName(6).focus();
    expect(getList()?.scrollTop).toBe(6 * ROW - view.height);

    getName(2).focus();
    expect(getList()?.scrollTop).toBe(ROW);
  });

  test('the keyboard taking half the screen keeps the typed name in view', () => {
    view.height = 600;
    seatNames({ count: 10 });
    openApp({ path: '/setup' });
    getName(8).focus();
    expect(getList()?.scrollTop).toBe(0);

    view.height = 120;
    fireEvent(window, new Event('resize'));

    expect(getList()?.scrollTop).toBe(8 * ROW - view.height);
  });
});
