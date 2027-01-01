import { Segmented } from '@/components/segmented';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, test } from 'bun:test';

const WIDTH = 100;

/** happy-dom has no layout: two items of 100px side by side. */
const setUp = () => {
  const chosen: number[] = [];
  render(
    <Segmented
      label="Mode"
      items={[{ label: 'Names' }, { label: 'Seats' }]}
      value={0}
      onChange={(index) => {
        chosen.push(index);
      }}
    />,
  );
  const buttons = screen.getAllByRole('button');
  buttons.forEach((button, index) => {
    Object.defineProperty(button, 'offsetLeft', { value: index * WIDTH });
    Object.defineProperty(button, 'offsetWidth', { value: WIDTH });
  });

  return { chosen, first: buttons[0], group: screen.getByRole('group', { name: 'Mode' }) };
};

const at = (x: number) => {
  return { pointerId: 1, clientX: x, button: 0, isPrimary: true };
};

describe('segmented', () => {
  test('a drag selects once, when it is let go', () => {
    const { chosen, first, group } = setUp();

    fireEvent.pointerDown(first, at(50));
    fireEvent.pointerMove(group, at(90));
    fireEvent.pointerMove(group, at(170));
    expect(chosen).toEqual([]);
    fireEvent.pointerUp(group, at(170));
    fireEvent.click(first, { detail: 1 });

    expect(chosen).toEqual([1]);
  });

  test.each(['pointerCancel', 'lostPointerCapture'] as const)('%s selects nothing', (type) => {
    const { chosen, first, group } = setUp();

    fireEvent.pointerDown(first, at(50));
    fireEvent.pointerMove(group, at(170));
    fireEvent[type](group, at(170));
    fireEvent.pointerUp(group, at(170));

    expect(chosen).toEqual([]);
  });

  test('Escape and a second finger give the drag up', () => {
    const { chosen, first, group } = setUp();

    fireEvent.pointerDown(first, at(50));
    fireEvent.pointerMove(group, at(170));
    fireEvent.keyDown(document.body, { key: 'Escape' });
    fireEvent.pointerUp(group, at(170));
    fireEvent.pointerDown(first, at(50));
    fireEvent.pointerMove(group, at(170));
    fireEvent.pointerDown(document.body, { pointerId: 2 });
    fireEvent.pointerUp(group, at(170));

    expect(chosen).toEqual([]);
  });

  test('losing the capture of a label does not cancel the drag', () => {
    const { chosen, first, group } = setUp();

    fireEvent.pointerDown(first, at(50));
    fireEvent.pointerMove(group, at(170));
    fireEvent.lostPointerCapture(first, at(170));
    fireEvent.pointerUp(group, at(170));

    expect(chosen).toEqual([1]);
  });
});
