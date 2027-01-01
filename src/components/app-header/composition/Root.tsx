import React from 'react';

import { FreshIconButton } from '@/components/action-button';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface IProps {
  title: string;
  onBack?: () => void;
  /** Instead of the back arrow. */
  left?: React.ReactNode;
  right?: React.ReactNode;
}

export const Root: React.FC<IProps> = ({ title, onBack, left, right }) => {
  const { t } = useTranslation();

  return (
    <header className="flex min-h-11 items-center gap-1 big:min-h-12">
      {onBack ? (
        <FreshIconButton aria-label={t('common.back')} onPress={onBack}>
          <ArrowLeft aria-hidden="true" />
        </FreshIconButton>
      ) : (
        (left ?? <span className="size-11 flex-none big:size-12" />)
      )}

      <h1 className="min-w-0 flex-1 text-center font-heading text-[min(1.5rem,9.4cqi)] leading-tight font-bold text-balance tall:text-[min(1.75rem,9.4cqi)] big:text-[length:min(1.75rem*var(--k),9.4cqi)] big:leading-[1.3]">
        {title}
      </h1>

      {right ?? <span className="size-11 flex-none big:size-12" />}
    </header>
  );
};
