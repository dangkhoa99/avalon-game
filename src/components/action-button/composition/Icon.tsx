import React from 'react';

import { Button } from '@/components/ui/button';
import { ActionButtonClasses } from '../common/classes';

interface IProps extends Omit<React.ComponentProps<typeof Button>, 'variant' | 'size'> {
  'aria-label': string;
}

export const Icon: React.FC<IProps> = (props) => {
  return <Button type="button" variant="ghost" className={ActionButtonClasses.icon()} {...props} />;
};
