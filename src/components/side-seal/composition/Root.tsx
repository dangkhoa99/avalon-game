import React from 'react';

import { Sides, type TSide } from '@/constants';
import { cn } from '@/helpers/class-name';
import { type LucideIcon, Shield, Skull } from 'lucide-react';

const LOOKS: Record<TSide, { icon: LucideIcon; className: string }> = {
  [Sides.GOOD]: { icon: Shield, className: 'bg-side-good' },
  [Sides.EVIL]: { icon: Skull, className: 'bg-side-evil' },
};

/** For public screens only; the side is always written in words beside it. */
export const Root: React.FC<{ side: TSide }> = ({ side }) => {
  const { icon: Icon, className } = LOOKS[side];

  return (
    <span
      aria-hidden="true"
      className={cn('inline-grid size-6.5 flex-none place-items-center rounded-full', className)}
    >
      <Icon className="size-4 stroke-[2.5] text-background" />
    </span>
  );
};
