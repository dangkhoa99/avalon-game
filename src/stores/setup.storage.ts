import { OptionalRoles, PlayerCountRules, type TOptionalRole } from '@/constants';
import { createJSONStorage, type StateStorage } from 'zustand/middleware';

/** What of a setup survives a reload: the chosen set of roles, never who was dealt which. */
export interface IStoredDraft {
  names: string[];
  customRoles: readonly TOptionalRole[] | null;
  hasLady: boolean;
}

export class SeatLimits {
  private static readonly COUNTS = Object.keys(PlayerCountRules.BY_PLAYER_COUNT).map(Number);

  static readonly MIN = Math.min(...this.COUNTS);

  static readonly MAX = Math.max(...this.COUNTS);
}

/** localStorage that may be blocked or full: the draft then lives in memory only. */
const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name);
    } catch (error) {
      reportError(error);

      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
    } catch (error) {
      // The typed names stay on screen.
      reportError(error);
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch (error) {
      reportError(error);
    }
  },
};

export class SetupStorage {
  static readonly JSON = createJSONStorage<IStoredDraft>(() => {
    return safeStorage;
  });

  /** `null` for anything that is not a draft this app could have written. */
  static read(stored: unknown): IStoredDraft | null {
    if (!stored || typeof stored !== 'object') {
      return null;
    }

    const draft: Partial<Record<keyof IStoredDraft, unknown>> = stored;
    const { names, customRoles, hasLady } = draft;
    const hasNames =
      Array.isArray(names) &&
      names.length >= SeatLimits.MIN &&
      names.length <= SeatLimits.MAX &&
      names.every((name) => {
        return typeof name === 'string';
      });
    const hasRoles =
      customRoles === null ||
      (Array.isArray(customRoles) &&
        new Set(customRoles).size === customRoles.length &&
        customRoles.every((role) => {
          return OptionalRoles.isValid(role);
        }));

    if (!hasNames || !hasRoles || typeof hasLady !== 'boolean') {
      return null;
    }

    return { names, customRoles, hasLady };
  }
}
