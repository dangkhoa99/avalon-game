import { App } from '@/App';
import { i18n } from '@/i18n';
import { useGameStore, useSettingsStore, useSetupStore } from '@/stores';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

export const resetApp = async () => {
  await i18n.changeLanguage('en');
  useSettingsStore.setState(useSettingsStore.getInitialState(), true);
  useSetupStore.setState(useSetupStore.getInitialState(), true);
  useGameStore.setState({ game: null, isHydrated: true });
  window.history.replaceState(null, '', '/');
};

const realNow = performance.now.bind(performance);

let skipped = 0;

/** As if the screen had been up for a while: a button that just came in takes presses again. */
export const skipTime = (milliseconds: number) => {
  skipped += milliseconds;

  performance.now = () => {
    return realNow() + skipped;
  };
};

export const skipGuard = () => {
  skipTime(500);
};

export const openApp = (opts: { path: string }) => {
  window.history.replaceState(null, '', opts.path);
  const person = userEvent.setup();
  // A person reads a screen before pressing on it; the guard has tests of its own.
  const user: typeof person = {
    ...person,
    click: (element) => {
      skipGuard();

      return person.click(element);
    },
  };
  render(<App />);

  return { user };
};

export const NAMES = ['An', 'Bình', 'Chi', 'Dũng', 'Em', 'Giang', 'Hà', 'Khoa', 'Lan', 'Minh'];

export const seatNames = (opts: { count: number }) => {
  const seats = NAMES.slice(0, opts.count).map((name, index) => {
    return { id: `p${index}`, name, isTouched: true };
  });
  useSetupStore.setState({ seats });
};

export const getNameValues = () => {
  return screen.getAllByRole<HTMLInputElement>('textbox').map((input) => {
    return input.value;
  });
};

export const getName = (n: number) => {
  return screen.getByRole<HTMLInputElement>('textbox', { name: `Name of player ${n}` });
};

export const getButton = (name: string | RegExp) => {
  return screen.getByRole<HTMLButtonElement>('button', { name });
};
