import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { cleanupLegacyStudyStorage } from './utils/legacyStudyStorageCleanup.ts';

cleanupLegacyStudyStorage();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
