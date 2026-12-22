import { useCallback, useEffect, useState } from "react";
import { apiErrorMessage } from "../api/client.js";

/**
 * Drives any list page against the backend's page/limit pagination contract
 * (PROJECT_PLAN.md §15.1) - no TanStack Query/SWR, just native state + a
 * refetch function components call after a mutation.
 */
export default function usePaginatedList(fetcher, initialParams = {}, deps = []) {
    const [params, setParams] = useState({ page: 1, limit: 10, ...initialParams });
    const [data, setData] = useState([]);
    const [pagination, setPagination] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const load = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await fetcher(params);
            setData(result.data);
            setPagination(result.pagination);
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setIsLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [JSON.stringify(params), ...deps]);

    useEffect(() => {
        load();
    }, [load]);

    const setPage = (page) => setParams((p) => ({ ...p, page }));
    const setLimit = (limit) => setParams((p) => ({ ...p, limit, page: 1 }));
    const setFilter = (key, value) => setParams((p) => ({ ...p, [key]: value, page: 1 }));

    return { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch: load };
}
