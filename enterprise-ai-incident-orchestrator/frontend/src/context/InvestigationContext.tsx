import React, { createContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { InvestigationResponse } from '../types/investigation';
import { investigationApi } from '../api/investigationApi';

export interface InvestigationContextState {
  investigation: InvestigationResponse | null;
  loading: boolean;
  error: string | null;
  triggerInvestigation: (issue: string, location?: string, product?: string, priority?: string) => Promise<void>;
  refreshInvestigation: () => Promise<void>;
  resetInvestigation: () => void;
}

export const InvestigationContext = createContext<InvestigationContextState | undefined>(undefined);

export const InvestigationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [investigation, setInvestigation] = useState<InvestigationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const triggerInvestigation = async (
    issue: string,
    location?: string,
    product?: string,
    priority?: string
  ) => {
    setLoading(true);
    setError(null);
    try {
      const data = await investigationApi.start(issue, location, product, priority);
      setInvestigation(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred during investigation start');
    } finally {
      setLoading(false);
    }
  };

  const refreshInvestigation = async () => {
    if (!investigation) return;
    try {
      const data = await investigationApi.get(investigation.investigation_id);
      setInvestigation(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred during investigation refresh');
    }
  };

  const resetInvestigation = () => {
    setInvestigation(null);
    setError(null);
    setLoading(false);
  };

  useEffect(() => {
    if (!investigation || investigation.status === 'COMPLETED') return;

    const interval = setInterval(() => {
      refreshInvestigation();
    }, 1500);

    return () => clearInterval(interval);
  }, [investigation]);

  return (
    <InvestigationContext.Provider
      value={{
        investigation,
        loading,
        error,
        triggerInvestigation,
        refreshInvestigation,
        resetInvestigation,
      }}
    >
      {children}
    </InvestigationContext.Provider>
  );
};
