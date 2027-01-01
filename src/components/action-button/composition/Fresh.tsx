import React from 'react';

import { useFreshPress } from '../common/hooks';
import { Root } from './Root';

type TProps = Omit<React.ComponentProps<typeof Root>, 'onClick'> & {
  onPress: () => void;
  isGuarded?: boolean;
};

export const Fresh: React.FC<TProps> = ({ onPress, isGuarded, ...props }) => {
  const press = useFreshPress({ onPress, isGuarded });

  return <Root {...props} {...press} />;
};
