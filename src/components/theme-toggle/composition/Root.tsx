import React from 'react';

import { Button } from '@/components/ui/button';
import { Themes } from '@/constants';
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

  const handleClick = () => {
    setTheme({ theme: isDark ? Themes.LIGHT : Themes.DARK });
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      aria-label={t(isDark ? 'theme.toLight' : 'theme.toDark')}
      onClick={handleClick}
    >
      {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>
  );
};
