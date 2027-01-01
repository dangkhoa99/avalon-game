import React, { useState } from 'react';

import { ActionButton } from '@/components/action-button';
import { AppHeader } from '@/components/app-header';
import { ScreenFrame } from '@/components/screen-frame';
import { Segmented } from '@/components/segmented';
import { AppRoutes } from '@/constants';
import { cn } from '@/helpers/class-name';
import { NameCheck } from '@/helpers/name-check';
import { useBack, useGo, useMoreBelow } from '@/hooks';
import { useSetupStore } from '@/stores';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { NameForm } from './common/constants';
import { useNameList } from './common/hooks';
import { useNameInView } from './common/useNameInView';
import { NameBar } from './composition/NameBar';
import { NameRow } from './composition/NameRow';
import { SeatList } from './composition/SeatList';

const NAMES = 0;

export const SetupNamesScreen: React.FC = () => {
  const { t } = useTranslation();
  const back = useBack({ to: AppRoutes.HOME });
  const go = useGo();
  const [mode, setMode] = useState(NAMES);
  const list = useNameList();
  const hasMore = useMoreBelow({ target: list.scroller });
  useNameInView({ list: list.scroller });
  const { removeSeat } = useSetupStore.getState();

  return (
    <ScreenFrame
      top={
        <>
          <AppHeader title={t('setup.names.title')} onBack={back} />

          <p className="truncate text-center leading-tight text-muted-foreground low:hidden big:text-balance big:whitespace-normal">
            {t('setup.names.hint')}
          </p>

          <Segmented
            label={t('setup.names.mode')}
            items={[{ label: t('setup.names.modeNames') }, { label: t('setup.names.modeSeats') }]}
            value={mode}
            onChange={setMode}
          />
        </>
      }
      actions={
        <>
          <NameBar
            count={list.seats.length}
            removed={list.removed}
            canAdd={list.canAdd && mode === NAMES}
            needsFix={mode !== NAMES && !list.isReady}
            addRef={list.addButton}
            onAdd={list.add}
            onUndo={list.undo}
          />

          <ActionButton
            ref={list.mainButton}
            disabled={!list.isReady}
            onClick={() => {
              go({ to: AppRoutes.ROLES });
            }}
          >
            {t('setup.names.next')}
          </ActionButton>
        </>
      }
    >
      <div
        ref={list.scroller}
        className={cn(
          // 5px of room each side, so the focus outline of the end buttons is not cut.
          'relative -mx-1.25 min-h-0 flex-1 scroller px-1.25',
          'big:w-[calc(100%+10px)] big:max-w-182.5 big:self-center big:[--line:max(50px,42px*var(--k))]',
          // A low list has no room to spare for the fade over its last row.
          hasMore && 'fade-more low:mask-none',
        )}
      >
        <motion.div
          key={mode}
          initial={{ opacity: 0, x: mode === NAMES ? -NameForm.SLIDE_IN : NameForm.SLIDE_IN }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.2 }}
        >
          {mode === NAMES ? (
            <ol>
              <AnimatePresence initial={false} mode="popLayout">
                {list.seats.map((seat, index) => {
                  return (
                    <motion.li
                      key={seat.id}
                      layout="position"
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={NameForm.LEAVE}
                      transition={NameForm.ROW}
                      className="border-t first:border-t-0"
                    >
                      <NameRow
                        seat={seat}
                        index={index}
                        problem={NameCheck.getProblem({ seats: list.seats, index })}
                        canRemove={list.canRemove}
                        onRename={list.rename}
                        onLeave={list.leave}
                        onRemove={removeSeat}
                        onKeyDown={list.handleKeyDown}
                      />
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ol>
          ) : (
            <SeatList seats={list.seats} />
          )}
        </motion.div>
      </div>
    </ScreenFrame>
  );
};
