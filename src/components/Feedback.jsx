export function LoadingSpinner({ label = "Loading..." }) {
    return (
        <div className="flex items-center justify-center py-12 text-sm text-[#758579]">
            <span className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-[#6a9270] border-t-transparent" />
            {label}
        </div>
    );
}

export function ErrorState({ message = "Something went wrong.", onRetry }) {
    return (
        <div className="rounded-2xl border border-rose-100 bg-rose-50/70 px-5 py-8 text-center">
            <p className="mb-3 text-sm text-rose-700">{message}</p>
            {onRetry && (
                <button onClick={onRetry} className="rounded-full border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-50">
                    Try again
                </button>
            )}
        </div>
    );
}

export function EmptyState({ title = "Nothing here yet", subtitle, illustration }) {
    return (
        <div className="px-5 py-12 text-center text-[#738176]">
            {illustration ? (
                <img src={illustration} alt="" className="mx-auto h-20 w-20 object-contain" />
            ) : (
                <span className="mx-auto grid h-10 w-10 place-items-center rounded-xl bg-[#edf3ed] text-lg text-[#64836a]">✳</span>
            )}
            <p className="mt-3 font-semibold text-[#435447]">{title}</p>
            {subtitle && <p className="mt-1 text-sm">{subtitle}</p>}
        </div>
    );
}
