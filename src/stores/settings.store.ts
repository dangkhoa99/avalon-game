import { LocalStorageKeys, ThemeSettings, type TTheme } from '@/constants';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ISettingsStore {
  theme: TTheme;
  setTheme: (opts: { theme: TTheme }) => void;
}

/** Small preferences that survive reloads; independent from the game itself. */
export const useSettingsStore = create<ISettingsStore>()(
  persist(
    (set) => {
      return {
        theme: ThemeSettings.DEFAULT,
        setTheme: (opts) => {
          set({ theme: opts.theme });
        },
      };
    },
    { name: LocalStorageKeys.SETTINGS },
  ),
);
