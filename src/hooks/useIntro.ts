import { useContext } from 'react';
import { IntroContext } from '../contexts/IntroContext';

export const useIntro = () => useContext(IntroContext);
