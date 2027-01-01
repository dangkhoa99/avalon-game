import React from 'react';

import { SideSeal } from '@/components/side-seal';
import { OptionalRoles, RoleKeys, RoleSides, type TOptionalRole } from '@/constants';
import { cn } from '@/helpers/class-name';
import { useTranslation } from 'react-i18next';
import { RoleForm } from '../common/constants';

interface ISwitchProps {
  isOn: boolean;
  seal: React.ReactNode;
  title: string;
  about: string;
  onToggle: () => void;
}

const SwitchRow: React.FC<ISwitchProps> = ({ isOn, seal, title, about, onToggle }) => {
  return (
    <li className="border-t first:border-t-0">
      <button
        type="button"
        role="switch"
        aria-checked={isOn}
        onClick={onToggle}
        className="flex min-h-14 w-full items-center gap-3 px-0.5 py-1 text-left -outline-offset-3 hover:bg-muted big:min-h-[calc(60px*var(--k))]"
      >
        {seal}

        <span className="min-w-0 flex-1">
          <b className="block text-lg leading-tight">{title}</b>

          <small className="block text-sm leading-tight text-muted-foreground">{about}</small>
        </span>

        <span
          aria-hidden="true"
          className={cn(
            'relative h-7.5 w-12.5 flex-none rounded-full border-2 transition-colors duration-150',
            'big:ml-3 big:origin-right big:scale-[calc((1+var(--k))/2)]',
            isOn ? 'border-primary bg-primary' : 'border-input',
          )}
        >
          <span
            className={cn(
              'absolute top-0.75 left-0.75 size-5 rounded-full transition-transform duration-150 motion-reduce:transition-none',
              isOn ? 'translate-x-5 bg-primary-foreground' : 'bg-input',
            )}
          />
        </span>
      </button>
    </li>
  );
};

interface IProps {
  roles: readonly TOptionalRole[];
  hasLady: boolean;
  onRole: (opts: { role: TOptionalRole }) => void;
  onLady: () => void;
}

export const RoleSwitches: React.FC<IProps> = ({ roles, hasLady, onRole, onLady }) => {
  const { t } = useTranslation();

  return (
    <ul>
      {OptionalRoles.values().map((role) => {
        return (
          <SwitchRow
            key={role}
            isOn={roles.includes(role)}
            seal={<SideSeal side={RoleSides.BY_ROLE[role]} />}
            title={t(RoleKeys.NAME[role])}
            about={t(RoleForm.ABOUT[role])}
            onToggle={() => {
              onRole({ role });
            }}
          />
        );
      })}

      <SwitchRow
        isOn={hasLady}
        // She belongs to no side: the space stays so the text lines up.
        seal={<span className="w-6.5 flex-none" />}
        title={t('setup.roles.lady')}
        about={t('setup.roles.ladyAbout')}
        onToggle={onLady}
      />
    </ul>
  );
};
