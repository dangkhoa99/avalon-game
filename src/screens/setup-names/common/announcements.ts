import { NameCheck } from '@/helpers/name-check';
import { type IDraftSeat } from '@/stores';
import { type Announcements, type UniqueIdentifier } from '@dnd-kit/core';
import { type TFunction } from 'i18next';

/** What a screen reader hears while a seat is dragged: names and seat numbers, never ids. */
export class SeatAnnouncements {
  static build(opts: { seats: readonly IDraftSeat[]; t: TFunction }): Announcements {
    const { seats, t } = opts;

    const getIndex = (id: UniqueIdentifier) => {
      return seats.findIndex((seat) => {
        return seat.id === id;
      });
    };

    /** `key` about the player `id`, at the seat of `at`. */
    const say = (key: string, id: UniqueIdentifier, at: UniqueIdentifier) => {
      const index = getIndex(id);
      const name = NameCheck.getSpoken({ name: seats[index].name, index });

      return t(key, { name, n: getIndex(at) + 1 });
    };

    return {
      onDragStart: ({ active }) => {
        return say('setup.names.dragOver', active.id, active.id);
      },
      onDragOver: ({ active, over }) => {
        return over ? say('setup.names.dragOver', active.id, over.id) : undefined;
      },
      onDragEnd: ({ active, over }) => {
        return over
          ? say('setup.names.dropped', active.id, over.id)
          : say('setup.names.dragCancelled', active.id, active.id);
      },
      onDragCancel: ({ active }) => {
        return say('setup.names.dragCancelled', active.id, active.id);
      },
    };
  }
}
