import { useState } from 'react';

import { AppRoutes } from '@/constants';
import { useLocation, useNavigationType } from 'react-router-dom';

/** True when the back button led from the game to a screen before it: home is meant. */
export const useLeftGame = (): boolean => {
  const { pathname } = useLocation();
  const navigation = useNavigationType();
  const [trail, setTrail] = useState({ path: pathname, from: '' });

  if (trail.path !== pathname) {
    setTrail({ path: pathname, from: trail.path });
  }

  return (
    navigation === 'POP' &&
    trail.from === AppRoutes.PLAY &&
    pathname !== AppRoutes.PLAY &&
    pathname !== AppRoutes.HOME
  );
};
