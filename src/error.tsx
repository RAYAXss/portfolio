import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LanguageProvider } from './contexts/LanguageContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ErrorPage from './pages/ErrorPage';
import './index.css';

// Entrée de 404.html : page d'erreur seule, sans le reste du site
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <ErrorPage />
      </LanguageProvider>
    </ThemeProvider>
  </StrictMode>
);
