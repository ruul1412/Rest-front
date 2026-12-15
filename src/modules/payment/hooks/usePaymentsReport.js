import { useCallback, useEffect, useState } from "react";
import { getPaymentsReport } from "../../admin/services/reportService";
import { getTables } from "../../tables/services/tableService";

export function usePaymentsReport(from, to) {
  const [report, setReport] = useState(null);
  const [tableNames, setTableNames] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!from || !to) return;

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const [reportResponse, tablesResponse] = await Promise.all([
        getPaymentsReport(from, to),
        getTables(1, 100).catch((e) => {
          console.error("Error al cargar las mesas:", e);
          return null;
        }),
      ]);

      setReport(reportResponse);
      setTableNames(
        (tablesResponse?.items ?? []).reduce((names, table) => {
          if (table.id !== null && table.id !== undefined) {
            names[table.id] = table.number;
          }
          return names;
        }, {})
      );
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

  return { report, tableNames, loading, error, reload: load };
}
