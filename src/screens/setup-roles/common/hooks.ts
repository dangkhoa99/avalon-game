import { useState } from 'react';

import {
  AppRoutes,
  Phases,
  Roles,
  RoleSides,
  Sides,
  type TOptionalRole,
  type TRole,
  type TSetupAdvice,
  type TSetupProblem,
} from '@/constants';
import { RoleSetup } from '@/game';
import { useGo } from '@/hooks';
import { selectRoles, useGameStore, useSetupStore } from '@/stores';

const isSameSet = (first: readonly TOptionalRole[], second: readonly TOptionalRole[]): boolean => {
  return (
    first.length === second.length &&
    first.every((role) => {
      return second.includes(role);
    })
  );
};

/**
 * The roles on the summary. With too many evil roles nothing can be dealt, so the chosen evil
 * roles are listed as they are beside the good side of the engine.
 */
const getListed = (opts: {
  playerCount: number;
  optionalRoles: readonly TOptionalRole[];
}): readonly TRole[] => {
  if (RoleSetup.getProblems(opts).length === 0) {
    return RoleSetup.getRoles(opts);
  }

  const isGood = (role: TRole) => {
    return RoleSides.BY_ROLE[role] === Sides.GOOD;
  };

  const good = RoleSetup.getRoles({ ...opts, optionalRoles: opts.optionalRoles.filter(isGood) });
  const evil = opts.optionalRoles.filter((role) => {
    return !isGood(role);
  });

  return [...good.filter(isGood), Roles.ASSASSIN, ...evil];
};

/** What the roles screen shows and does; every rule comes from the engine. */
export const useRoleSetup = () => {
  const go = useGo();
  const seats = useSetupStore((state) => {
    return state.seats;
  });
  const roles = useSetupStore(selectRoles);
  const hasLady = useSetupStore((state) => {
    return state.hasLady;
  });
  const saved = useGameStore((state) => {
    return state.game;
  });
  const [isAsking, setIsAsking] = useState(false);

  const setup = { playerCount: seats.length, optionalRoles: roles };
  const problem: TSetupProblem | undefined = RoleSetup.getProblems(setup)[0];
  const advice: TSetupAdvice | undefined = RoleSetup.getAdvice(setup)[0];
  const dealt = getListed(setup);

  const sets = [RoleSetup.getDefaultRoles({ playerCount: seats.length }), RoleSetup.BASIC_ROLES];
  const preset = sets.findIndex((set) => {
    return isSameSet(set, roles);
  });

  // A typed object keeps the literal types: a plain property would widen them to `string`.
  const notice: { problem: TSetupProblem | undefined; advice: TSetupAdvice | undefined } = {
    problem,
    advice,
  };

  const choosePreset = (index: number) => {
    // `null` keeps following the suggested set when the player count changes.
    useSetupStore.getState().setRoles({ roles: index === 0 ? null : sets[index] });
  };

  const deal = () => {
    useGameStore.getState().start({
      seats: seats.map((seat) => {
        return { id: seat.id, name: seat.name };
      }),
      optionalRoles: roles,
      hasLady,
    });
    go({ to: AppRoutes.PLAY, options: { replace: true } });
  };

  const requestDeal = () => {
    if (saved && saved.phase !== Phases.FINISHED) {
      setIsAsking(true);

      return;
    }

    deal();
  };

  return {
    playerCount: seats.length,
    names: seats.map((seat) => {
      return seat.name;
    }),
    roles,
    hasLady,
    ...notice,
    dealt,
    preset,
    isAsking,
    choosePreset,
    requestDeal,
    confirmDeal: () => {
      setIsAsking(false);
      deal();
    },
    cancelDeal: () => {
      setIsAsking(false);
    },
  };
};
