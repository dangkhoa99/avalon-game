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

export const openApp = (opts: { path: string }) => {
  window.history.replaceState(null, '', opts.path);
  const user = userEvent.setup();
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

const realNow = performance.now.bind(performance);

let skipped = 0;

/** As if the screen had been up for a while: a button that just came in takes presses again. */
export const skipGuard = () => {
  skipped += 500;

  performance.now = () => {
    return realNow() + skipped;
  };
};
