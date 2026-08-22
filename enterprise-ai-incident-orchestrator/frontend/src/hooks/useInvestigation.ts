import { useContext } from 'react';
import { InvestigationContext } from '../context/InvestigationContext';
import type { InvestigationContextState } from '../context/InvestigationContext';

export const useInvestigation = (): InvestigationContextState => {
  const context = useContext(InvestigationContext);
  if (!context) {
    throw new Error('useInvestigation must be used within an InvestigationProvider');
  }
  return context;
};

export default useInvestigation;
