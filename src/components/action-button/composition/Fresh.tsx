import React from 'react';

import { useFreshPress } from '../common/hooks';
import { Root } from './Root';

type TProps = Omit<React.ComponentProps<typeof Root>, 'onClick'> & {
  onPress: () => void;
  isQuick?: boolean;
};

export const Fresh: React.FC<TProps> = ({ onPress, isQuick, ...props }) => {
  const press = useFreshPress({ onPress, isQuick });

  return <Root {...props} {...press} />;
};
