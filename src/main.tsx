import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { LanguageProvider } from './contexts/LanguageContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { IntroProvider } from './contexts/IntroContext';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <LanguageProvider>
        <IntroProvider>
          <HashRouter>
            <App />
          </HashRouter>
        </IntroProvider>
      </LanguageProvider>
    </ThemeProvider>
  </StrictMode>
);
