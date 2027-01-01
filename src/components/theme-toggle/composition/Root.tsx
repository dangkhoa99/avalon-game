import React from 'react';

import { IconButton } from '@/components/action-button';
import { Themes } from '@/constants';
import { ThemeSwap } from '@/helpers/theme-swap';
import { useSettingsStore } from '@/stores';
import { Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const Root: React.FC = () => {
  const { t } = useTranslation();

  const theme = useSettingsStore((state) => {
    return state.theme;
  });
  const setTheme = useSettingsStore((state) => {
    return state.setTheme;
  });

  const isDark = theme === Themes.DARK;

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    // Read at tap time: a second tap can arrive before this button was drawn again.
    const next = useSettingsStore.getState().theme === Themes.DARK ? Themes.LIGHT : Themes.DARK;

    ThemeSwap.run({
      button: event.currentTarget,
      theme: next,
      apply: () => {
        setTheme({ theme: next });
      },
    });
  };

  return (
    <IconButton aria-label={t(isDark ? 'theme.toLight' : 'theme.toDark')} onClick={handleClick}>
      {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </IconButton>
  );
};
