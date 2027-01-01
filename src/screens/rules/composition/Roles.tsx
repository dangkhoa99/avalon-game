import React from 'react';

import { SideSeal } from '@/components/side-seal';
import { RoleKeys, SideKeys, Sides } from '@/constants';
import { useTranslation } from 'react-i18next';
import { RulesContent } from '../common/constants';

export const Roles: React.FC = () => {
  const { t } = useTranslation();

  return Sides.values().map((side) => {
    return (
      <React.Fragment key={side}>
        <h3 className="flex items-center gap-2 text-lg font-bold">
          <SideSeal side={side} />

          {t(SideKeys.SIDE_NAME[side])}
        </h3>

        <ul className="mt-1.5 mb-4 divide-y">
          {RulesContent.ROLES[side].map((role) => {
            return (
              <li key={role} className="py-1.75">
                <b className="block text-lg leading-tight">{t(RoleKeys.NAME[role])}</b>

                <span className="text-muted-foreground">{t(RoleKeys.RULE[role])}</span>
              </li>
            );
          })}
        </ul>
      </React.Fragment>
    );
  });
};
