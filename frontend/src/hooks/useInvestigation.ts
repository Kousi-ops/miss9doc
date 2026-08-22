import { useState, useRef } from 'react';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export const useInvestigation = () => {
  const [investigation, setInvestigation] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  const pollInvestigation = (investigationId: string) => {
    stopPolling();

    pollRef.current = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/v1/investigations/${investigationId}`);
        if (!res.ok) return;
        const envelope = await res.json();
        const data = envelope.data;
        setInvestigation(data);

        // Stop polling once investigation reaches a terminal state
        const done = data.status === 'ROOT_CAUSE_IDENTIFIED' || data.status === 'COMPLETED';
        if (done) {
          stopPolling();
        }
      } catch {
        // Backend unreachable — will retry on next tick
      }
    }, 2000);
  };

  const triggerInvestigation = async (
    issue: string,
    location: string,
    product: string,
    priority: string
  ) => {
    setLoading(true);
    setInvestigation(null);
    stopPolling();

    try {
      const res = await fetch(`${API_BASE}/api/v1/investigations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_issue: issue,
          location,
          application: product,
          priority,
        }),
      });

      if (!res.ok) {
        const err = await res.text();
        console.error('Investigation start failed:', err);
        setLoading(false);
        return;
      }

      const envelope = await res.json();
      const data = envelope.data;
      setInvestigation(data);
      setLoading(false);

      // Begin polling for live updates
      pollInvestigation(data.investigation_id);
    } catch (e) {
      console.error('Failed to start investigation:', e);
      setLoading(false);
    }
  };

  const resetInvestigation = () => {
    stopPolling();
    setInvestigation(null);
    setLoading(false);
  };

  return { investigation, loading, triggerInvestigation, resetInvestigation };
};
