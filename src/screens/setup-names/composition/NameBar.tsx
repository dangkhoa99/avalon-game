import React from 'react';

import { useFreshPress } from '@/components/action-button';
import { cn } from '@/helpers/class-name';
import { NameCheck } from '@/helpers/name-check';
import { type IDraftSeat, SeatLimits } from '@/stores';
import { Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface IProps {
  count: number;
  removed: { seat: IDraftSeat; index: number } | null;
  canAdd: boolean;
  /** A name the next step waits for, where the names cannot be seen. */
  needsFix: boolean;
  addRef: React.Ref<HTMLButtonElement>;
  onAdd: (opts: { byKeyboard: boolean }) => void;
  onUndo: (opts: { byKeyboard: boolean }) => void;
}

/** Stands for the name while the text is cut in two. */
const SLOT = '\u0000';

const STATUS_KEYS: Partial<Record<number, string>> = {
  [SeatLimits.MIN]: 'setup.names.countMin',
  [SeatLimits.MAX]: 'setup.names.full',
};

/** A row that never moves: what happened on the left, Add always in the same place. */
export const NameBar: React.FC<IProps> = (props) => {
  const { t } = useTranslation();
  const { removed, count } = props;
  const name = removed ? removed.seat.name.trim() || String(removed.index + 1) : '';
  // The second tap on "New game" can land here.
  const add = useFreshPress({ onPress: props.onAdd });
  const [before, after] = t('setup.names.undo', { name: SLOT }).split(SLOT);

  return (
    <div className="grid min-h-11 grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
      <output className="block min-w-0 leading-tight lining-nums">
        {props.needsFix ? (
          <span className="font-bold text-destructive">{t('setup.names.needsFix')}</span>
        ) : null}

        {!props.needsFix && removed ? (
          <button
            type="button"
            aria-label={t('setup.names.undo', {
              name: NameCheck.getSpoken({ name: removed.seat.name, index: removed.index }),
            })}
            className="flex min-h-11 max-w-full items-center font-extrabold whitespace-pre text-primary underline underline-offset-3"
            onClick={(event) => {
              props.onUndo({ byKeyboard: event.detail === 0 });
            }}
          >
            {/* Only the name is cut; the words around it always show. */}
            <span className="flex-none">{before}</span>

            <b className="min-w-0 truncate">{name}</b>

            <span className="flex-none">{after}</span>
          </button>
        ) : null}

        {!props.needsFix && !removed
          ? t(STATUS_KEYS[count] ?? 'setup.names.count', { count })
          : null}
      </output>

      <button
        ref={props.addRef}
        type="button"
        aria-label={t('setup.names.addLabel')}
        // A tap must not steal the focus: that would open or close the phone keyboard.
        onMouseDown={(event) => {
          event.preventDefault();
        }}
        {...add}
        className={cn(
          'flex min-h-11 items-center gap-1.5 rounded-full border-[1.5px] border-input pr-4 pl-3 font-extrabold whitespace-nowrap text-primary',
          !props.canAdd && 'invisible',
        )}
      >
        <Plus aria-hidden="true" className="size-5 stroke-3" />

        {t('setup.names.add')}
      </button>
    </div>
  );
};
