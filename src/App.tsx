import React, { useState } from 'react';

import { ScreenTransition } from '@/components/screen-transition';
import { AppRoutes } from '@/constants';
import { GameHistory } from '@/helpers/game-history';
import { useLeftGame, useTheme } from '@/hooks';
import { HomeScreen } from '@/screens/home';
import { PlayScreen } from '@/screens/play';
import { RulesScreen } from '@/screens/rules';
import { SetupNamesScreen } from '@/screens/setup-names';
import { SetupRolesScreen } from '@/screens/setup-roles';
import { useGameStore } from '@/stores';
import { MotionConfig } from 'motion/react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from 'react-router-dom';

const Screens: React.FC = () => {
  const location = useLocation();
  const navigation = useNavigationType();
  const isHydrated = useGameStore((state) => {
    return state.isHydrated;
  });

  const isStray = useLeftGame();

  // Nothing may show "no saved game" before it was read.
  if (!isHydrated) {
    return null;
  }

  if (isStray) {
    return <Navigate to={AppRoutes.HOME} replace />;
  }

  return (
    <ScreenTransition screenKey={location.pathname} isBack={navigation === 'POP'}>
      <Routes location={location}>
        <Route path={AppRoutes.HOME} element={<HomeScreen />} />

        <Route path={AppRoutes.RULES} element={<RulesScreen />} />

        <Route path={AppRoutes.SETUP} element={<SetupNamesScreen />} />

        <Route path={AppRoutes.ROLES} element={<SetupRolesScreen />} />

        <Route path={AppRoutes.PLAY} element={<PlayScreen />} />

        <Route path="*" element={<Navigate to={AppRoutes.HOME} replace />} />
      </Routes>
    </ScreenTransition>
  );
};

export const App: React.FC = () => {
  useTheme();
  // Before the router reads the history.
  useState(GameHistory.ensureHomeBelow);

  return (
    <MotionConfig reducedMotion="user">
      {/* Not a transition: a screen can then be shown inside the tap that asks for it. */}
      <BrowserRouter useTransitions={false}>
        <Screens />
      </BrowserRouter>
    </MotionConfig>
  );
};
