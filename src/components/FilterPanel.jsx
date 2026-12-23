import { useState } from "react";

function FunnelIcon() {
    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3.5 5h17L14 13.5V20l-4 2v-8.5L3.5 5Z" />
        </svg>
    );
}

/**
 * A small square icon-only button (no "Filters" label) for a page's top-right
 * action row, alongside its primary button (+ Add course, etc). Toggles the
 * SearchFilterBar below it open/closed - state is lifted to the page via
 * useFilterToggle() so both pieces share it without any context plumbing.
 */
export function FilterIconButton({ open, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-expanded={open}
            aria-label="Toggle filters"
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition ${
                open ? "border-[#F69133] bg-[#fdf1e4] text-[#c06a16]" : "border-[#e4e7ec] bg-white text-[#44546b] hover:border-[#F69133]"
            }`}
        >
            <FunnelIcon />
        </button>
    );
}

export function useFilterToggle() {
    return useState(false);
}

/**
 * One continuous rounded bar - the search box is always its first segment;
 * extra filter controls (status select, date range) appear as additional
 * segments, separated by a thin divider, only once FilterIconButton toggles
 * `open` - all inside the SAME border, not as separate floating pills.
 */
export default function SearchFilterBar({ search, open, filters }) {
    if (!search && !open) return null;
    return (
        <div className="flex w-fit flex-wrap items-stretch divide-x divide-[#e4e7ec] overflow-hidden rounded-full border border-[#e4e7ec] bg-white">
            {search && <div className="flex items-center px-4">{search}</div>}
            {open && <div className="flex flex-wrap items-center gap-2 px-3 py-1.5">{filters}</div>}
        </div>
    );
}
