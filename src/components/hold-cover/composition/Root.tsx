import React from 'react';

import { FreshButton } from '@/components/action-button';
import { RoundTable } from '@/components/round-table';
import { ScreenFrame } from '@/components/screen-frame';
import { cn } from '@/helpers/class-name';
import { useIsPresent } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { useHold } from '../common/hooks';
import { CoverHeading } from './Heading';

interface IProps {
  name: string;
  /** Whose secret this is: a hold never carries over to another one. */
  secretId: string;
  seatCount: number;
  /** How many of this round are done. */
  turn: number;
  renderSecret: () => React.ReactNode;
  nextLabel: string;
  onNext: () => void;
}

/** The pass-around screen: hold to see, lift to hide. Give it a new `key` per player's secret. */
export const Root: React.FC<IProps> = (props) => {
  const { t } = useTranslation();
  const isPresent = useIsPresent();
  const { isHeld, hasCovered, hasLooked, handlers } = useHold({ secretId: props.secretId });
  const isShown = isHeld && isPresent;

  return (
    <ScreenFrame
      isCompact
      top={<CoverHeading name={props.name} />}
      actions={
        <div className="flex flex-col items-center gap-3 short:gap-2.25">
          <button
            type="button"
            {...handlers}
            className={cn(
              'z-10 size-27 touch-none rounded-full bg-primary px-2 text-[length:min(1.125rem,21px)] leading-none font-extrabold whitespace-pre-line text-primary-foreground select-none [-webkit-touch-callout:none]',
              'tall:size-31 tall:text-xl short:size-23 big:size-33 big:text-[length:22px]',
              'hover:bg-[color-mix(in_srgb,var(--primary)_86%,var(--foreground))]',
              isHeld
                ? 'ring-3 ring-primary ring-offset-4 ring-offset-background'
                : 'ring-8 ring-background',
            )}
          >
            {t(isHeld ? 'play.cover.release' : 'play.cover.hold')}
          </button>

          <FreshButton
            isQuick
            variant="outline"
            className="min-h-11 px-5 big:min-h-11 big:text-[length:min(var(--text-base),5.3cqi)] big:whitespace-nowrap"
            disabled={!hasLooked}
            onPress={props.onNext}
          >
            {props.nextLabel}
          </FreshButton>
        </div>
      }
    >
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 flex items-end justify-center transition-[opacity,scale] duration-200',
          isHeld ? 'scale-94 opacity-0 transition-none' : 'opacity-100',
        )}
      >
        <RoundTable
          seatCount={props.seatCount}
          turn={props.turn}
          className="size-full big:max-h-205"
        />
      </div>

      {isShown ? (
        <div className="absolute inset-0 animate-[rise_180ms_ease-out]">{props.renderSecret()}</div>
      ) : null}

      {!isHeld && hasCovered ? (
        <div className="pointer-events-none absolute inset-0 m-auto max-h-95 animate-[fade-away_240ms_ease-out_forwards] rounded-3xl bg-card tall:max-h-120 big:max-h-115 big:max-w-105" />
      ) : null}
    </ScreenFrame>
  );
};
