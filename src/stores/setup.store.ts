import { LocalStorageKeys, type TOptionalRole } from '@/constants';
import { type ISeat, NameRules, RoleSetup } from '@/game';
import { create, type StateCreator } from 'zustand';
import { persist } from 'zustand/middleware';
import { type IStoredDraft, SeatLimits, SetupStorage } from './setup.storage';

export interface IDraftSeat extends ISeat {
  /** An empty name is only reported once the field was left. */
  isTouched: boolean;
}

interface ISetupDraft {
  seats: IDraftSeat[];
  /** `null` follows the suggested set of the player count. */
  customRoles: readonly TOptionalRole[] | null;
  hasLady: boolean;
  removed: { seat: IDraftSeat; index: number } | null;
}

interface ISetupStore extends ISetupDraft {
  addSeat: () => string;
  removeSeat: (opts: { id: string }) => void;
  undoRemove: () => string | null;
  renameSeat: (opts: { id: string; name: string }) => void;
  touchSeat: (opts: { id: string }) => void;
  /** A new visit of the names: no empty name is held against the player yet. */
  untouchEmptySeats: () => void;
  moveSeat: (opts: { id: string; index: number }) => void;
  setRoles: (opts: { roles: readonly TOptionalRole[] | null }) => void;
  toggleRole: (opts: { role: TOptionalRole }) => void;
  toggleLady: () => void;
  reset: () => void;
}

export { SeatLimits };

let serial = 0;

const createSeat = (): IDraftSeat => {
  serial += 1;

  return { id: `seat-${serial}`, name: '', isTouched: false };
};

const createDraft = (): ISetupDraft => {
  return {
    seats: Array.from({ length: SeatLimits.MIN }, createSeat),
    customRoles: null,
    hasLady: false,
    removed: null,
  };
};

export const selectRoles = (state: ISetupStore): readonly TOptionalRole[] => {
  return state.customRoles ?? RoleSetup.getDefaultRoles({ playerCount: state.seats.length });
};

const createStore: StateCreator<ISetupStore> = (set, get) => {
  const updateSeat = (opts: { id: string; change: Partial<IDraftSeat> }) => {
    const seats = get().seats.map((seat) => {
      return seat.id === opts.id ? { ...seat, ...opts.change } : seat;
    });

    set({ seats });
  };

  return {
    ...createDraft(),
    addSeat: () => {
      const seat = createSeat();
      const { seats } = get();

      if (seats.length >= SeatLimits.MAX) {
        return '';
      }

      set({ seats: [...seats, seat], removed: null });

      return seat.id;
    },
    removeSeat: (opts) => {
      const { seats } = get();
      const index = seats.findIndex((seat) => {
        return seat.id === opts.id;
      });

      if (index < 0 || seats.length <= SeatLimits.MIN) {
        return;
      }

      set({ seats: seats.toSpliced(index, 1), removed: { seat: seats[index], index } });
    },
    undoRemove: () => {
      const { seats, removed } = get();

      if (!removed || seats.length >= SeatLimits.MAX) {
        return null;
      }

      set({ seats: seats.toSpliced(removed.index, 0, removed.seat), removed: null });

      return removed.seat.id;
    },
    renameSeat: (opts) => {
      updateSeat({ id: opts.id, change: { name: opts.name } });
      set({ removed: null });
    },
    touchSeat: (opts) => {
      updateSeat({ id: opts.id, change: { isTouched: true } });
    },
    untouchEmptySeats: () => {
      const untouch = (seat: IDraftSeat) => {
        return NameRules.clean(seat) === '' ? { ...seat, isTouched: false } : seat;
      };

      const { seats, removed } = get();

      set({
        seats: seats.map(untouch),
        removed: removed && { ...removed, seat: untouch(removed.seat) },
      });
    },
    moveSeat: (opts) => {
      const { seats } = get();
      const from = seats.findIndex((seat) => {
        return seat.id === opts.id;
      });

      if (from < 0 || opts.index < 0 || opts.index >= seats.length) {
        return;
      }

      set({ seats: seats.toSpliced(from, 1).toSpliced(opts.index, 0, seats[from]), removed: null });
    },
    setRoles: (opts) => {
      set({ customRoles: opts.roles });
    },
    toggleRole: (opts) => {
      const roles = selectRoles(get());
      const next: readonly TOptionalRole[] = roles.includes(opts.role)
        ? roles.filter((role) => {
            return role !== opts.role;
          })
        : [...roles, opts.role];

      set({ customRoles: next });
    },
    toggleLady: () => {
      set({ hasLady: !get().hasLady });
    },
    reset: () => {
      set(createDraft());
    },
  };
};

export const useSetupStore = create<ISetupStore>()(
  persist(createStore, {
    name: LocalStorageKeys.SETUP,
    storage: SetupStorage.JSON,
    partialize: (state): IStoredDraft => {
      return {
        names: state.seats.map((seat) => {
          return seat.name;
        }),
        customRoles: state.customRoles,
        hasLady: state.hasLady,
      };
    },
    // Only names are stored: each seat gets a new id, so ids cannot collide after a reload.
    merge: (persisted, current) => {
      const draft = SetupStorage.read(persisted);

      if (!draft) {
        return current;
      }

      const seats = draft.names.map((name) => {
        return { ...createSeat(), name };
      });

      return { ...current, seats, customRoles: draft.customRoles, hasLady: draft.hasLady };
    },
  }),
);
