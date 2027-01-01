import { DatabaseKeys, type TOptionalRole } from '@/constants';
import { GameCreator, GameEngine, type ISeat, type TGameAction, type TGameState } from '@/game';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { databaseStorage } from './database.storage';

interface IGameStore {
  game: TGameState | null;
  /** False until the saved game was read: nothing may decide "there is no game" before. */
  isHydrated: boolean;
  start: (opts: {
    seats: readonly ISeat[];
    optionalRoles: readonly TOptionalRole[];
    hasLady: boolean;
  }) => void;
  /** The only way a game moves on. A wrong action throws and changes nothing. */
  dispatch: (opts: { action: TGameAction }) => void;
}

export const useGameStore = create<IGameStore>()(
  persist(
    (set, get) => {
      return {
        game: null,
        isHydrated: false,
        start: (opts) => {
          set({ game: GameCreator.create({ ...opts, rng: Math.random }) });
        },
        dispatch: (opts) => {
          const { game } = get();

          if (game) {
            set({ game: GameEngine.reduce({ state: game, action: opts.action }) });
          }
        },
      };
    },
    {
      name: DatabaseKeys.GAME,
      storage: createJSONStorage(() => {
        return databaseStorage;
      }),
      partialize: (state) => {
        return { game: state.game };
      },
      // Also runs after a failed read: the app must not wait forever.
      onRehydrateStorage: () => {
        return (_state, error) => {
          if (error) {
            reportError(error);
          }

          queueMicrotask(() => {
            useGameStore.setState({ isHydrated: true });
          });
        };
      },
    },
  ),
);
