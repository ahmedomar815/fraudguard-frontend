import { useEffect, useState } from 'react';
import { getDashboardSummary } from '../services/dashboardService.js';

const emptySummary = { transactions: '—', flagged: '—', confirmed: '—', rate: '—' };

export function useDashboardSummary() {
  const [summary, setSummary] = useState(emptySummary);

  useEffect(() => {
    let active = true;
    getDashboardSummary()
      .then((data) => {
        if (active && data) setSummary({ ...emptySummary, ...data });
      })
      .catch(() => {
        // The dashboard remains usable while the backend is unavailable.
      });
    return () => { active = false; };
  }, []);

  return { summary };
}
