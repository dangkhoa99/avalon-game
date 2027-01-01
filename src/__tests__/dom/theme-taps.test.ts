import { Themes } from '@/constants';
import { ThemeSwap } from '@/helpers/theme-swap';
import { fireEvent } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';

/** happy-dom has no view transitions: one that runs until it is skipped or ended. */
const startFake = () => {
  let end = () => {};

  const finished = new Promise<void>((resolve) => {
    end = resolve;
  });
  const transition = {
    finished,
    ready: new Promise<void>(() => {}),
    skipTransition: () => {
      return end();
    },
  };

  Reflect.set(document, 'startViewTransition', (change: () => void) => {
    change();

    return transition;
  });

  return transition;
};

let clicks: string[] = [];

let transition: ReturnType<typeof startFake>;

const addButton = (name: string) => {
  const button = document.createElement('button');
  button.textContent = name;
  button.addEventListener('click', () => {
    clicks.push(name);
  });
  document.body.append(button);

  return button;
};

const TAP = { pointerId: 1, isPrimary: true, button: 0, clientX: 40, clientY: 40 };

const root = () => {
  return document.documentElement;
};

const settle = async () => {
  await new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
};

beforeEach(() => {
  clicks = [];
  transition = startFake();
  const toggle = addButton('toggle');
  const target = addButton('New game');
  const label = document.createElement('span');
  target.append(label);
  // The page is hit-testable again once the transition is gone.
  Reflect.set(document, 'elementFromPoint', () => {
    return label;
  });
  ThemeSwap.run({ button: toggle, theme: Themes.LIGHT, apply: () => {} });
});

afterEach(async () => {
  transition.skipTransition();
  await settle();
  document.body.replaceChildren();
  Reflect.deleteProperty(document, 'startViewTransition');
});

describe('a tap while the theme circle runs', () => {
  test('ends the circle and clicks the button under it, once', async () => {
    let isSkipped = false;
    transition.finished.then(
      () => {
        isSkipped = true;
      },
      () => {},
    );

    fireEvent.pointerDown(root(), TAP);
    fireEvent.pointerUp(root(), TAP);
    // A mouse press that began on <html> also ends there.
    fireEvent.click(root(), TAP);
    await settle();

    expect(isSkipped).toBe(true);
    expect(clicks).toEqual(['New game']);
  });

  test.each([
    [
      'moved too far',
      () => {
        fireEvent.pointerUp(root(), { ...TAP, clientX: 90 });
        fireEvent.click(root(), { ...TAP, clientX: 90 });
      },
    ],
    [
      'moved away and back',
      () => {
        fireEvent.pointerMove(root(), { ...TAP, clientX: 90 });
        fireEvent.pointerUp(root(), TAP);
        fireEvent.click(root(), TAP);
      },
    ],
    [
      'was cancelled',
      () => {
        fireEvent.pointerCancel(root(), TAP);
        fireEvent.pointerUp(root(), TAP);
        fireEvent.click(root(), TAP);
      },
    ],
    [
      'had a second finger',
      () => {
        fireEvent.pointerDown(root(), { ...TAP, pointerId: 2, isPrimary: false });
        fireEvent.pointerUp(root(), TAP);
        fireEvent.click(root(), TAP);
      },
    ],
  ])('forwards nothing when the press %s', async (_name, finish) => {
    fireEvent.pointerDown(root(), TAP);
    finish();
    await settle();

    expect(clicks).toEqual([]);
  });

  test('nothing is forwarded once the circle has ended by itself', async () => {
    transition.skipTransition();
    await settle();

    fireEvent.pointerDown(root(), TAP);
    fireEvent.pointerUp(root(), TAP);
    await settle();

    expect(clicks).toEqual([]);
  });

  test('a click the browser delivers itself is not repeated', async () => {
    const button = [...document.querySelectorAll('button')][1];

    fireEvent.pointerDown(root(), TAP);
    fireEvent.pointerUp(root(), TAP);
    // After a touch the browser finds the button once the circle is gone.
    fireEvent.click(button, TAP);
    await settle();

    expect(clicks).toEqual(['New game']);
  });

  test('a press that reaches the page is left alone', async () => {
    fireEvent.pointerDown(document.body, TAP);
    fireEvent.pointerUp(document.body, TAP);
    await settle();

    expect(clicks).toEqual([]);
  });
});
