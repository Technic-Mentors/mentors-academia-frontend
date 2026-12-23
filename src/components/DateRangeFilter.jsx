/**
 * A "from / to" date range filter, built to drop straight into any
 * usePaginatedList page: pass its `params` and `setFilter` through and this
 * wires itself up as `setFilter("dateFrom", ...)` / `setFilter("dateTo", ...)`,
 * the same convention every other filter (status, search) on these pages
 * already uses.
 */
export default function DateRangeFilter({ dateFrom, dateTo, onChange }) {
    const hasValue = Boolean(dateFrom || dateTo);
    return (
        <div className="flex flex-wrap items-center gap-1.5">
            <input
                type="date"
                aria-label="From date"
                value={dateFrom || ""}
                max={dateTo || undefined}
                onChange={(e) => onChange("dateFrom", e.target.value || undefined)}
                className="rounded-full border border-[#e4e7ec] bg-white px-3 py-2 text-sm text-[#44546b] outline-none focus:border-[#F69133]"
            />
            <span className="text-xs text-[#8a94a6]">to</span>
            <input
                type="date"
                aria-label="To date"
                value={dateTo || ""}
                min={dateFrom || undefined}
                onChange={(e) => onChange("dateTo", e.target.value || undefined)}
                className="rounded-full border border-[#e4e7ec] bg-white px-3 py-2 text-sm text-[#44546b] outline-none focus:border-[#F69133]"
            />
            {hasValue && (
                <button
                    type="button"
                    onClick={() => {
                        onChange("dateFrom", undefined);
                        onChange("dateTo", undefined);
                    }}
                    className="text-xs font-semibold text-[#8a94a6] hover:text-[#44546b]"
                >
                    Clear
                </button>
            )}
        </div>
    );
}
