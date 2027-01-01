import React, { useRef } from 'react';

import { IconButton } from '@/components/action-button';
import { cn } from '@/helpers/class-name';
import { NameCheck } from '@/helpers/name-check';
import { type IDraftSeat, useSetupStore } from '@/stores';
import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import { flushSync } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { SeatAnnouncements } from '../common/announcements';

const SLIDE = { duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)' };

interface IRowProps {
  seat: IDraftSeat;
  index: number;
  isLast: boolean;
  onStep: (opts: { id: string; index: number; way: 'up' | 'down' }) => void;
}

const SeatRow: React.FC<IRowProps> = ({ seat, index, isLast, onStep }) => {
  const { t } = useTranslation();
  const sortable = useSortable({
    id: seat.id,
    transition: SLIDE,
    attributes: { roleDescription: t('setup.names.dragRole') },
  });
  const name = NameCheck.getSpoken({ name: seat.name, index });

  return (
    <li
      ref={sortable.setNodeRef}
      data-seat={seat.id}
      style={{
        transform: CSS.Translate.toString(sortable.transform),
        transition: sortable.transition,
      }}
      className={cn(
        'flex min-h-14 items-center border-t first:border-t-0 big:min-h-[calc(var(--line)+6px)]',
        sortable.isDragging && 'relative z-10 mx-0.5 rounded-xl bg-card ring-2 ring-primary',
      )}
    >
      <IconButton
        {...sortable.attributes}
        {...sortable.listeners}
        ref={sortable.setActivatorNodeRef}
        // The browser would scroll instead of letting the row be dragged.
        style={{ touchAction: 'none' }}
        aria-label={t('setup.names.drag', { name })}
      >
        <GripVertical aria-hidden="true" className="text-muted-foreground" />
      </IconButton>

      <span className="min-w-0 flex-1 truncate text-[length:min(var(--text-lg),6cqw)] font-bold">
        {seat.name || index + 1}
      </span>

      <IconButton
        data-way="up"
        disabled={index === 0}
        aria-label={t('setup.names.up', { name })}
        onClick={() => {
          onStep({ id: seat.id, index: index - 1, way: 'up' });
        }}
      >
        <ArrowUp aria-hidden="true" />
      </IconButton>

      <IconButton
        data-way="down"
        disabled={isLast}
        aria-label={t('setup.names.down', { name })}
        onClick={() => {
          onStep({ id: seat.id, index: index + 1, way: 'down' });
        }}
      >
        <ArrowDown aria-hidden="true" />
      </IconButton>
    </li>
  );
};

export const SeatList: React.FC<{ seats: readonly IDraftSeat[] }> = ({ seats }) => {
  const { t } = useTranslation();
  const list = useRef<HTMLOListElement>(null);
  const moveSeat = useSetupStore((state) => {
    return state.moveSeat;
  });
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const ids = seats.map((seat) => {
    return seat.id;
  });

  const handleStep: IRowProps['onStep'] = ({ id, index, way }) => {
    flushSync(() => {
      moveSeat({ id, index });
    });

    // Moving a row takes the focus with it; at an end the other arrow takes over.
    const row = list.current?.querySelector(`[data-seat="${id}"]`);
    const same = row?.querySelector<HTMLButtonElement>(`[data-way="${way}"]:not(:disabled)`);
    const other = row?.querySelector<HTMLButtonElement>('[data-way]:not(:disabled)');
    (same ?? other)?.focus({ preventScroll: true });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const index = ids.indexOf(String(event.over?.id));

    if (index >= 0) {
      moveSeat({ id: String(event.active.id), index });
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[restrictToVerticalAxis, restrictToParentElement]}
      onDragEnd={handleDragEnd}
      accessibility={{
        announcements: SeatAnnouncements.build({ seats, t }),
        screenReaderInstructions: { draggable: t('setup.names.dragHelp') },
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ol ref={list}>
          {seats.map((seat, index) => {
            return (
              <SeatRow
                key={seat.id}
                seat={seat}
                index={index}
                isLast={index === seats.length - 1}
                onStep={handleStep}
              />
            );
          })}
        </ol>
      </SortableContext>
    </DndContext>
  );
};
