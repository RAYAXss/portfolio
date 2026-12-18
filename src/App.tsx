import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Navigation from './components/layout/Navigation';
import Footer from './components/layout/Footer';
import Intro from './components/layout/Intro';
import LatentGrain from './components/layout/LatentGrain';

import HomePage from './pages/HomePage';

import { ContactProvider } from './contexts/ContactContext';
import { useLanguage } from './hooks/useLanguage';

function App() {
  const { lang } = useLanguage();

  React.useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <div className="min-h-screen">
      <LatentGrain />
      <Intro />
      <div className="relative z-10">
        <ContactProvider>
          <Navigation />
          <Routes>
            <Route path="/" element={<HomePage />} />
            {/* Page unique : les anciennes adresses (#/comfyui, #/agents-skills) ramènent à l'accueil */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <Footer />
        </ContactProvider>
      </div>
    </div>
  );
}

export default App;
