import React from 'react';

import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useTranslation } from 'react-i18next';

export const HomePage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-5 py-3">
      <header className="flex items-center justify-end gap-2">
        <LanguageSwitcher />

        <ThemeToggle />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
        <img src="/icon.svg" alt="" width={112} height={112} className="rounded-3xl" />

        <h1 className="text-5xl font-extrabold tracking-tight">{t('app.title')}</h1>

        <p className="text-muted-foreground">{t('app.tagline')}</p>
      </main>
    </div>
  );
};
