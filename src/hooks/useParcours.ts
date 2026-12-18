import { useContext } from 'react';
import { ParcoursContext } from '../contexts/ParcoursContext';

export const useParcours = () => useContext(ParcoursContext);
