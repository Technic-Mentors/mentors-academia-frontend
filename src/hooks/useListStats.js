import { useEffect, useState } from "react";

/**
 * Cheap stat-card counts for a paginated admin list page: re-calls the same
 * list endpoint once per filter value with limit=1 (only pagination.totalRecords
 * is read, never the rows) plus once unfiltered for the "Total" card - no
 * dedicated backend aggregate endpoint needed. Scoped to the same
 * cross-cutting filters (e.g. date range) as the table, deliberately
 * excluding the table's own primary filter (the one being broken down).
 */
export default function useListStats(listFn, values, filterParams = {}, filterKey = "status") {
    const [stats, setStats] = useState(null);
    const key = JSON.stringify(filterParams);
    const valuesKey = values.join(",");

    useEffect(() => {
        let cancelled = false;
        Promise.all([
            listFn({ ...filterParams, limit: 1 }).then((r) => r.pagination?.totalRecords || 0),
            ...values.map((value) => listFn({ ...filterParams, [filterKey]: value, limit: 1 }).then((r) => r.pagination?.totalRecords || 0))
        ])
            .then(([total, ...counts]) => {
                if (!cancelled) setStats({ total, ...Object.fromEntries(values.map((v, i) => [v, counts[i]])) });
            })
            .catch(() => {});
        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [listFn, key, valuesKey, filterKey]);

    return stats;
}
