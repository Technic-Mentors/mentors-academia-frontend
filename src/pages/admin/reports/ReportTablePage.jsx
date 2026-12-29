import { useState } from "react";
import usePaginatedList from "../../../hooks/usePaginatedList.js";
import { apiErrorMessage } from "../../../api/client.js";
import { useToast } from "../../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../../components/Feedback.jsx";
import Pagination from "../../../components/Pagination.jsx";
import Breadcrumbs from "../../../components/Breadcrumbs.jsx";
import Button from "../../../components/Button.jsx";
import DateRangeFilter from "../../../components/DateRangeFilter.jsx";
import StatCard from "../../../components/StatCard.jsx";
import Icon from "../../../components/Icon.jsx";

/**
 * One report = one page: a compact title, a stats-card row that recomputes
 * from the same filtered/date-ranged query the table runs (not just the
 * current page's rows), a date-range filter (only for the reports that
 * support one), a real paginated table backed by the same
 * usePaginatedList/Pagination pattern every other admin list page uses, and
 * a "Download CSV" action - every report page in the Reports submodule is a
 * thin wrapper around this shared shell.
 */
export default function ReportTablePage({ title, description, statCards, listFn, exportFn, dated }) {
    const toast = useToast();
    const [columns, setColumns] = useState([]);
    const [stats, setStats] = useState(null);
    const [downloading, setDownloading] = useState(false);

    const fetcher = (params) =>
        listFn(params).then((res) => {
            setColumns(res.columns);
            setStats(res.stats || null);
            return res;
        });
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(fetcher, {});

    const download = async () => {
        setDownloading(true);
        try {
            await exportFn(dated ? { dateFrom: params.dateFrom, dateTo: params.dateTo } : undefined);
            toast.success("Download started");
        } catch (err) {
            toast.error(apiErrorMessage(err));
        } finally {
            setDownloading(false);
        }
    };

    return (
        <div>
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Reports" }, { label: title }]} />
            <div className="mb-4">
                <h2 className="text-lg font-bold text-[#1f2b47]">{title}</h2>
                <p className="mt-0.5 text-xs text-[#6b7589]">{description}</p>
            </div>

            {statCards && stats && (
                <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {statCards.map((card) => (
                        <StatCard
                            key={card.label}
                            label={card.label}
                            value={card.format ? card.format(stats[card.key]) : stats[card.key]}
                            icon={<Icon name={card.icon} />}
                            color={card.color}
                        />
                    ))}
                </div>
            )}

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                {dated ? (
                    <DateRangeFilter dateFrom={params.dateFrom} dateTo={params.dateTo} onChange={setFilter} />
                ) : (
                    <span />
                )}
                <Button tone="admin" variant="secondary" onClick={download} disabled={downloading} className="px-4 py-2 text-xs">
                    {downloading ? "Preparing..." : "Download CSV"}
                </Button>
            </div>

            {isLoading ? (
                <LoadingSpinner />
            ) : error ? (
                <ErrorState message={error} onRetry={refetch} />
            ) : data.length === 0 ? (
                <EmptyState title="No data for this report yet" subtitle="Try a different date range, or check back later." />
            ) : (
                <div className="overflow-x-auto rounded-xl border border-[#e9ebf1] bg-white">
                    <table className="w-full min-w-[640px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-[#f0f1f5] bg-[#fafbfc] text-xs font-semibold uppercase tracking-wide text-[#8a94a6]">
                                {columns.map((column) => (
                                    <th key={column} className="px-4 py-2.5">
                                        {column}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((row, rowIndex) => (
                                <tr key={rowIndex} className="border-b border-[#f0f1f5] last:border-0 hover:bg-[#fafbfc]">
                                    {row.map((cell, cellIndex) => (
                                        <td key={cellIndex} className="px-4 py-2.5 text-[#44546b]">
                                            {cell ?? "—"}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
        </div>
    );
}
