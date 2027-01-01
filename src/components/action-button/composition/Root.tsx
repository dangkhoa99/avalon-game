import React from 'react';

import { Button } from '@/components/ui/button';
import { ActionButtonClasses } from '../common/classes';
import { type TButtonLook } from '../common/types';

interface IProps extends Omit<React.ComponentProps<typeof Button>, 'variant' | 'className'> {
  variant?: TButtonLook;
  className?: string;
}

export const Root: React.FC<IProps> = ({ variant, className, ...props }) => {
  return (
    <Button
      type="button"
      variant={variant}
      className={ActionButtonClasses.root({ variant, className })}
      {...props}
    />
  );
};
