import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { applyTheme, useThemeStore } from '@/store/theme';
import './index.css';

applyTheme(useThemeStore.getState().theme);

const root = document.getElementById('root');
if (!root) throw new Error('#root elementi topilmadi');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
