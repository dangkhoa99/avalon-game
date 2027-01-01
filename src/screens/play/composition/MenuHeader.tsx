import React, { useState } from 'react';

import { FreshIconButton } from '@/components/action-button';
import { AppHeader } from '@/components/app-header';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { History, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { type IMenu } from './Board';

/** Leave on the left, after asking; history on the right. */
export const MenuHeader: React.FC<{ title: string; menu: IMenu }> = ({ title, menu }) => {
  const { t } = useTranslation();
  const [isAsking, setIsAsking] = useState(false);

  return (
    <>
      <AppHeader
        title={title}
        left={
          <FreshIconButton
            aria-label={t('play.actions.leave')}
            onPress={() => {
              setIsAsking(true);
            }}
          >
            <X aria-hidden="true" />
          </FreshIconButton>
        }
        right={
          <FreshIconButton aria-label={t('play.actions.history')} onPress={menu.onHistory}>
            <History aria-hidden="true" />
          </FreshIconButton>
        }
      />

      <ConfirmDialog
        isOpen={isAsking}
        title={t('play.leave.title')}
        text={t('play.leave.text')}
        cancelLabel={t('play.leave.cancel')}
        confirmLabel={t('play.leave.confirm')}
        onCancel={() => {
          setIsAsking(false);
        }}
        onConfirm={() => {
          setIsAsking(false);
          menu.onLeave();
        }}
      />
    </>
  );
};
