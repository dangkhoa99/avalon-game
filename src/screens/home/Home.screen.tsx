import React from 'react';

import { LanguageSwitcher } from '@/components/language-switcher';
import { ThemeToggle } from '@/components/theme-toggle';
import { useTranslation } from 'react-i18next';
import { HomeClasses } from './common/classes';

export const HomeScreen: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className={HomeClasses.root()}>
      <header className={HomeClasses.header()}>
        <LanguageSwitcher />

        <ThemeToggle />
      </header>

      <main className={HomeClasses.main()}>
        <img src="/icon.svg" alt="" width={112} height={112} className="rounded-3xl" />

        <h1 className={HomeClasses.title()}>{t('app.title')}</h1>

        <p className="text-muted-foreground">{t('app.tagline')}</p>
      </main>
    </div>
  );
};
