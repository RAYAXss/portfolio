import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import HardwareGuide from '../components/studio/HardwareGuide';

/** Page dédiée « quel modèle pour ma machine » : sortie du Studio IA, pour ne pas allonger son onglet. */
const HardwarePage: React.FC = () => {
  const { t } = useLanguage();

  // Le routeur ne remet pas le scroll en haut : sans ça, on arrive où on a cliqué sur la page précédente.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <section className="pt-32 pb-24">
      <div className="max-w-page mx-auto px-5 sm:px-8 lg:px-12">
        <Link
          to="/"
          className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-content-muted hover:text-content transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          {t.hardwarePage.back}
        </Link>
        <div className="mt-8">
          <HardwareGuide />
        </div>
      </div>
    </section>
  );
};

export default HardwarePage;
