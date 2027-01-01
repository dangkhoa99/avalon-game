import { StrictMode } from 'react';

import { ApplicationError } from '@/common';
import { ElementIds } from '@/constants';
import { createRoot } from 'react-dom/client';
import './i18n';
import './index.css';
import { App } from './App';

const container = document.getElementById(ElementIds.ROOT);

if (!container) {
  throw ApplicationError.getError({
    message: `[main] No #${ElementIds.ROOT} element | Add it to index.html`,
  });
}

const root = createRoot(container);

root.render(
  <StrictMode>
    <App />
  </StrictMode>,
);
