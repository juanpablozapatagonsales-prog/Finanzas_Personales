
import { useCallback, useEffect, useState } from "react";

import { fetchDashboardSummary } from "../services/dashboardService.js";

import {
  currentMonth,
  shiftMonth,
} from "../../../shared/utils/format.js";

export function useDashboard() {
  const [month, setMonth] = useState(currentMonth());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    Promise.resolve()
      .then(() => {
        if (cancelled) return undefined;

        setLoading(true);
        setError(null);

        return fetchDashboardSummary(month);
      })
      .then((summary) => {
        if (!cancelled && summary !== undefined) {
          setData(summary);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [month, reloadKey]);

  const goPrevMonth = useCallback(
    () => setMonth((value) => shiftMonth(value, -1)),
    [],
  );

  const goNextMonth = useCallback(
    () => setMonth((value) => shiftMonth(value, 1)),
    [],
  );

  const reload = useCallback(
    () => setReloadKey((value) => value + 1),
    [],
  );

  return {
    month,
    data,
    loading,
    error,
    isUnauthorized: error?.status === 401,
    isCurrentMonth: month === currentMonth(),
    goPrevMonth,
    goNextMonth,
    reload,
  };
}
