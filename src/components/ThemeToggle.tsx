import React from 'react';

import { Button } from '@/components/ui/button';
import { THEME } from '@/const/theme';
import { useSettingsStore } from '@/store/settingsStore';
import { Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export const ThemeToggle: React.FC = () => {
  const { t } = useTranslation();

  const theme = useSettingsStore((s) => s.theme);
  const setTheme = useSettingsStore((s) => s.setTheme);

  const isDark = theme === THEME.DARK;

  return (
    <Button
      variant="outline"
      size="icon"
      aria-label={t(isDark ? 'theme.toLight' : 'theme.toDark')}
      onClick={() => setTheme(isDark ? THEME.LIGHT : THEME.DARK)}
    >
      {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>
  );
};
