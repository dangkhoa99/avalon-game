import React from 'react';

import { ROUTES } from '@/const/routes';
import { useTheme } from '@/hooks/useTheme';
import { HomePage } from '@/pages/HomePage';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

const App: React.FC = () => {
  useTheme();

  return (
    <BrowserRouter>
      <Routes>
        <Route path={ROUTES.HOME} element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
