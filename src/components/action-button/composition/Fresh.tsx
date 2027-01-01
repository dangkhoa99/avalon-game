import React from 'react';

import { useFreshPress } from '../common/hooks';
import { Root } from './Root';

type TProps = Omit<React.ComponentProps<typeof Root>, 'onClick'> & { onPress: () => void };

export const Fresh: React.FC<TProps> = ({ onPress, ...props }) => {
  const press = useFreshPress({ onPress });

  return <Root {...props} {...press} />;
};
