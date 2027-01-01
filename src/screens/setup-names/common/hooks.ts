import { useRef } from 'react';

import { NameCheck } from '@/helpers/name-check';
import { SeatLimits, useSetupStore } from '@/stores';
import { useReducedMotion } from 'motion/react';
import { flushSync } from 'react-dom';
import { NameForm } from './constants';

/** Adding, removing and undoing, with the focus and scroll that go with them. */
export const useNameList = () => {
  const seats = useSetupStore((state) => {
    return state.seats;
  });
  const removed = useSetupStore((state) => {
    return state.removed;
  });
  const isCalm = useReducedMotion();
  const scroller = useRef<HTMLDivElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const mainButton = useRef<HTMLButtonElement>(null);

  const getInput = (opts: { id: string }) => {
    return scroller.current?.querySelector<HTMLInputElement>(`[data-seat="${opts.id}"] input`);
  };

  const canAdd = seats.length < SeatLimits.MAX;
  const canRemove = seats.length > SeatLimits.MIN;
  const isReady = NameCheck.isReady({
    names: seats.map((seat) => {
      return seat.name;
    }),
  });

  /** `byKeyboard` moves the focus to the new name; a tap never opens the phone keyboard. */
  const add = (opts: { byKeyboard: boolean }) => {
    const isTyping =
      document.activeElement instanceof HTMLInputElement &&
      scroller.current?.contains(document.activeElement);
    let id = '';

    flushSync(() => {
      id = useSetupStore.getState().addSeat();
    });

    const input = id ? getInput({ id }) : null;

    if (!input) {
      return;
    }

    if (opts.byKeyboard || isTyping) {
      input.focus({ preventScroll: true });
    }

    const behavior = isCalm ? 'instant' : 'smooth';
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior });
    input
      .closest('[data-seat]')
      ?.animate?.(
        [{ backgroundColor: 'var(--card)' }, { backgroundColor: 'transparent' }],
        NameForm.NEW_ROW,
      );
  };

  const undo = (opts: { byKeyboard: boolean }) => {
    let id: string | null = null;

    flushSync(() => {
      id = useSetupStore.getState().undoRemove();
    });

    if (id && opts.byKeyboard) {
      getInput({ id })?.focus();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>, opts: { index: number }) => {
    if (event.nativeEvent.isComposing) {
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();

      if (event.repeat) {
        return;
      }

      const next = seats[opts.index + 1];
      const after = canAdd ? addButton.current : mainButton.current;
      (next ? getInput(next) : after)?.focus();

      return;
    }

    const isErase = event.key === 'Backspace' || event.key === 'Delete';

    // A key held down to clear the text does not remove the player.
    if (!isErase || event.repeat || event.currentTarget.value !== '' || !canRemove) {
      return;
    }

    event.preventDefault();
    const target = event.key === 'Delete' ? opts.index : Math.max(opts.index - 1, 0);

    flushSync(() => {
      useSetupStore.getState().removeSeat(seats[opts.index]);
    });

    const left = useSetupStore.getState().seats;
    getInput(left[Math.min(target, left.length - 1)])?.focus();
  };

  return {
    seats,
    removed,
    scroller,
    addButton,
    mainButton,
    canAdd,
    canRemove,
    isReady,
    add,
    undo,
    handleKeyDown,
  };
};
