import React from 'react';

import { SideSeal } from '@/components/side-seal';
import { PlayerCountRules, RoleKeys, RoleSides, SideKeys, Sides, type TRole } from '@/constants';
import { AnimatePresence, motion } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { RoleForm } from '../common/constants';

const MOVE = { duration: 0.16 };

interface IProps {
  playerCount: number;
  roles: readonly TRole[];
}

/** The set that will be dealt. Names that stay keep their element, so nothing flickers. */
export const Summary: React.FC<IProps> = ({ playerCount, roles }) => {
  const { t } = useTranslation();
  const rule = PlayerCountRules.BY_PLAYER_COUNT[playerCount];
  const places = { [Sides.GOOD]: rule?.good, [Sides.EVIL]: rule?.evil };

  return (
    <dl className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-2.5 gap-y-1 text-sm leading-tight big:gap-x-3.5 big:gap-y-2 big:text-base">
      {Sides.values().map((side) => {
        const dealt = roles.filter((role) => {
          return RoleSides.BY_ROLE[role] === side;
        });

        return (
          <React.Fragment key={side}>
            <dt className="flex h-6.5 items-center gap-2 text-base font-bold whitespace-nowrap lining-nums big:h-auto big:min-h-7.5 big:self-start">
              <SideSeal side={side} />
              {t(SideKeys.SHORT_NAME[side])} {places[side]}
            </dt>

            <dd className="relative flex min-h-[2.4em] min-w-0 flex-wrap content-start gap-x-1 pt-1">
              <AnimatePresence initial={false} mode="popLayout">
                {[...new Set(dealt)].map((role, index, all) => {
                  const count = dealt.filter((other) => {
                    return other === role;
                  }).length;

                  return (
                    <motion.span
                      key={role}
                      layout="position"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={MOVE}
                      className="whitespace-nowrap"
                    >
                      {t(RoleKeys.NAME[role])}
                      {RoleForm.COUNTED.includes(role) ? ` x${count}` : null}
                      {index < all.length - 1 ? ',' : null}
                    </motion.span>
                  );
                })}
              </AnimatePresence>
            </dd>
          </React.Fragment>
        );
      })}
    </dl>
  );
};
