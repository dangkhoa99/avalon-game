import React from 'react';

import { useFreshPress } from '../common/hooks';
import { Icon } from './Icon';

type TProps = Omit<React.ComponentProps<typeof Icon>, 'onClick'> & { onPress: () => void };

/** An icon that leaves a screen, such as Back: it waits like any other button that does. */
export const FreshIcon: React.FC<TProps> = ({ onPress, ...props }) => {
  const press = useFreshPress({ onPress });

  return <Icon {...props} {...press} />;
};
