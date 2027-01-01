import React, { useRef } from 'react';

import { FreshButton } from '@/components/action-button';
import { AppHeader } from '@/components/app-header';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { ScreenFrame } from '@/components/screen-frame';
import { Segmented } from '@/components/segmented';
import { AppRoutes } from '@/constants';
import { cn } from '@/helpers/class-name';
import { NameCheck } from '@/helpers/name-check';
import { useBack, useMoreBelow } from '@/hooks';
import { useSetupStore } from '@/stores';
import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router-dom';
import { useRoleSetup } from './common/hooks';
import { Notice } from './composition/Notice';
import { RoleSwitches } from './composition/RoleSwitches';
import { Summary } from './composition/Summary';

export const SetupRolesScreen: React.FC = () => {
  const { t } = useTranslation();
  const back = useBack({ to: AppRoutes.SETUP });
  const setup = useRoleSetup();
  const scroller = useRef<HTMLDivElement>(null);
  const hasMore = useMoreBelow({ target: scroller });
  const { toggleRole, toggleLady } = useSetupStore.getState();

  // Reached without names that can be dealt to: the names come first.
  if (!NameCheck.isReady({ names: setup.names })) {
    return <Navigate to={AppRoutes.SETUP} replace />;
  }

  return (
    <ScreenFrame
      top={
        <>
          <AppHeader title={t('setup.roles.title')} onBack={back} />

          <Segmented
            label={t('setup.roles.preset')}
            items={[{ label: t('setup.roles.suggested') }, { label: t('setup.roles.basic') }]}
            value={setup.preset}
            onChange={setup.choosePreset}
          />

          <Summary playerCount={setup.playerCount} roles={setup.dealt} />
        </>
      }
      actions={
        <>
          <Notice playerCount={setup.playerCount} problem={setup.problem} advice={setup.advice} />

          <FreshButton isGuarded disabled={Boolean(setup.problem)} onPress={setup.requestDeal}>
            {t('setup.roles.start')}
          </FreshButton>
        </>
      }
    >
      <div
        ref={scroller}
        className={cn(
          'min-h-0 flex-1 scroller big:w-full big:max-w-180 big:self-center',
          hasMore && 'fade-more',
        )}
      >
        <RoleSwitches
          roles={setup.roles}
          hasLady={setup.hasLady}
          onRole={toggleRole}
          onLady={toggleLady}
        />
      </div>

      <ConfirmDialog
        isOpen={setup.isAsking}
        title={t('home.replace.title')}
        text={t('home.replace.text')}
        cancelLabel={t('common.cancel')}
        confirmLabel={t('home.replace.confirm')}
        isDestructive
        onCancel={setup.cancelDeal}
        onConfirm={setup.confirmDeal}
      />
    </ScreenFrame>
  );
};
