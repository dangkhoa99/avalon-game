import { useEffect } from 'react';

import { ThemePaint } from '@/helpers/theme-paint';
import { useSettingsStore } from '@/stores';

export const useTheme = (): void => {
  const theme = useSettingsStore((state) => {
    return state.theme;
  });

  useEffect(() => {
    ThemePaint.apply({ theme });
  }, [theme]);
};
