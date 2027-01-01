import React from 'react';

import { FreshButton } from '@/components/action-button';
import { RoundTable } from '@/components/round-table';
import { ScreenFrame } from '@/components/screen-frame';
import { useTranslation } from 'react-i18next';

interface IProps {
  seatCount: number;
  text?: React.ReactNode;
  actionLabel: string;
  onAction: () => void;
}

/** After the phone went round: it goes back to the middle of the table. */
export const Root: React.FC<IProps> = ({ seatCount, text, actionLabel, onAction }) => {
  const { t } = useTranslation();

  return (
    <ScreenFrame
      isCompact
      top={
        <>
          <h1 className="mt-4 text-center font-heading text-3xl leading-tight font-bold text-balance">
            {t('play.table.place')}
          </h1>

          {text ? <p className="text-center text-balance text-muted-foreground">{text}</p> : null}
        </>
      }
      actions={<FreshButton onPress={onAction}>{actionLabel}</FreshButton>}
    >
      <RoundTable
        seatCount={seatCount}
        turn={0}
        className="absolute inset-0 m-auto size-full big:max-h-205"
      />
    </ScreenFrame>
  );
};
