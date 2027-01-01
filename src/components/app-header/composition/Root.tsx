import React from 'react';

import { IconButton } from '@/components/action-button';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface IProps {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
}

export const Root: React.FC<IProps> = ({ title, onBack, right }) => {
  const { t } = useTranslation();

  return (
    <header className="flex min-h-11 items-center gap-1">
      {onBack ? (
        <IconButton aria-label={t('common.back')} onClick={onBack}>
          <ArrowLeft aria-hidden="true" />
        </IconButton>
      ) : (
        <span className="size-11 flex-none" />
      )}

      <h1 className="min-w-0 flex-1 text-center font-heading text-[min(1.5rem,9.4cqi)] leading-tight font-bold text-balance tall:text-[min(1.75rem,9.4cqi)]">
        {title}
      </h1>

      {right ?? <span className="size-11 flex-none" />}
    </header>
  );
};
