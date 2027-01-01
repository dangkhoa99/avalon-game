import React from 'react';

import { IconButton } from '@/components/action-button';
import { NameLimits, type TNameProblem } from '@/constants';
import { NameRules } from '@/game';
import { cn } from '@/helpers/class-name';
import { NameCheck } from '@/helpers/name-check';
import { type IDraftSeat } from '@/stores';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NameForm } from '../common/constants';

interface IProps {
  seat: IDraftSeat;
  index: number;
  problem: TNameProblem | null;
  canRemove: boolean;
  onRename: (opts: { id: string; name: string }) => void;
  onLeave: (opts: { id: string }) => void;
  onRemove: (opts: { id: string }) => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>, opts: { index: number }) => void;
}

export const NameRow: React.FC<IProps> = (props) => {
  const { t } = useTranslation();
  const { seat, index, problem } = props;
  const length = NameRules.getLength(seat);
  const hasCounter = length >= NameLimits.MAX_LENGTH - NameForm.COUNTER_MARGIN;
  const errorId = `${seat.id}-error`;

  return (
    <div
      data-seat={seat.id}
      className="flex min-h-14 items-center pb-1.5 big:min-h-[calc(var(--line)+6px)]"
    >
      <span className="w-7 flex-none text-center font-extrabold text-muted-foreground lining-nums big:w-[max(28px,2.4ch)]">
        {index + 1}
      </span>

      {/* The name, number, counter and X share one line; the error has its own space below. */}
      <span
        className={cn(
          'relative flex h-12.5 min-w-0 flex-1 big:h-(--line)',
          'after:absolute after:inset-x-0 after:-bottom-1.5 after:h-0.5 after:bg-transparent',
          'focus-within:after:bg-ring',
          problem && 'after:bg-destructive',
          problem &&
            'focus-within:after:h-1 focus-within:after:bg-[linear-gradient(var(--ring)_50%,var(--destructive)_50%)]',
        )}
      >
        <input
          name={seat.id}
          value={seat.name}
          autoComplete="off"
          spellCheck={false}
          placeholder={t('setup.names.placeholder')}
          enterKeyHint="next"
          aria-label={t('setup.names.input', { n: index + 1 })}
          aria-invalid={problem ? true : undefined}
          aria-describedby={errorId}
          className={cn(
            'size-full min-w-0 bg-transparent px-2 text-[length:min(1.125rem,6cqw)] font-bold text-ellipsis outline-none focus-visible:outline-none big:text-[length:min(var(--text-lg),6cqw,var(--line)*0.48)]',
            'placeholder:font-normal placeholder:text-muted-foreground',
            hasCounter && 'pr-14',
          )}
          onChange={(event) => {
            props.onRename({ id: seat.id, name: event.target.value });
          }}
          onBlur={() => {
            props.onLeave({ id: seat.id });
          }}
          onKeyDown={(event) => {
            props.onKeyDown(event, { index });
          }}
        />

        {hasCounter ? (
          <span
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-[length:min(var(--text-sm),5cqw)] font-medium text-muted-foreground lining-nums tabular-nums',
              problem && 'font-bold text-destructive',
            )}
          >
            {length}/{NameLimits.MAX_LENGTH}
          </span>
        ) : null}

        <span
          id={errorId}
          aria-live="polite"
          className="pointer-events-none absolute -bottom-0.75 left-2 text-[length:min(0.875rem,5cqw)] leading-4 font-bold whitespace-nowrap text-destructive big:text-[length:max(15px,var(--line)*0.28)] big:leading-[calc(var(--line)*0.32)]"
        >
          {problem ? t(NameForm.ERRORS[problem]) : null}
        </span>
      </span>

      <IconButton
        tabIndex={-1}
        disabled={!props.canRemove}
        aria-label={t('setup.names.remove', {
          name: NameCheck.getSpoken({ name: seat.name, index }),
        })}
        onClick={() => {
          props.onRemove({ id: seat.id });
        }}
      >
        <X aria-hidden="true" />
      </IconButton>
    </div>
  );
};
