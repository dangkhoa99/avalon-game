import React from 'react';

import { AppRoutes } from '@/constants';
import { useTheme } from '@/hooks';
import { HomeScreen } from '@/screens/home';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

export const App: React.FC = () => {
  useTheme();

  return (
    <BrowserRouter>
      <Routes>
        <Route path={AppRoutes.HOME} element={<HomeScreen />} />
      </Routes>
    </BrowserRouter>
  );
};
