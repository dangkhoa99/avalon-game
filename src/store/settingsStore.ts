import { STORAGE } from '@/const/storage';
import { DEFAULT_THEME, type Theme } from '@/const/theme';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface SettingsStore {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

/** Small preferences that survive reloads; independent from the game itself. */
export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      theme: DEFAULT_THEME,
      setTheme: (theme) => set({ theme }),
    }),
    { name: STORAGE.SETTINGS_KEY },
  ),
);
