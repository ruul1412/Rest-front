import { useCallback, useEffect, useState } from "react";
import { getPaymentsReport } from "../../admin/services/reportService";

export function usePaymentsReport(from, to) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!from || !to) return;

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      setReport(await getPaymentsReport(from, to));
    } catch (e) {
      console.error(e);
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [from, to]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  return { report, loading, error, reload: load };
}
