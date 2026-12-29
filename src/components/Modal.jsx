import { useEffect } from "react";
import { createPortal } from "react-dom";

/**
 * Generic, reusable dialog - replaces ad hoc browser confirm()/prompt() calls
 * with an in-app modal matching the rest of the dashboard's design system.
 * Closes on Escape and on backdrop click; traps nothing fancy, just focuses
 * the dialog region for screen readers.
 */
export default function Modal({ open, onClose, title, children, maxWidth = "max-w-lg", tone = "default" }) {
    useEffect(() => {
        if (!open) return undefined;
        const onKeyDown = (event) => {
            if (event.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
        };
    }, [open, onClose]);

    if (!open) return null;

    // Admin and instructor both use the redesign's compact dialog chrome,
    // just in their own accent color; default (student/public) is untouched.
    const compact = tone === "admin" || tone === "instructor";
    const borderColor = tone === "admin" ? "border-[#e3e6ee]" : "border-[#e3e8e2]";
    const titleColor = tone === "admin" ? "text-[#1f2a47]" : "text-[#1f2e22]";
    const closeHoverColor = tone === "admin" ? "text-[#5b6478] hover:bg-[#f5f6fa]" : "text-[#657368] hover:bg-[#f5f6fa]";

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <button
                aria-label="Close dialog"
                onClick={onClose}
                className="absolute inset-0 bg-[#193126]/40 backdrop-blur-[2px]"
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className={
                    compact
                        ? `relative w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-lg border ${borderColor} bg-white p-4 sm:p-5`
                        : `relative w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-3xl border border-[#e7ece5] bg-white p-5 shadow-2xl sm:p-7`
                }
            >
                <div className={compact ? "mb-3 flex items-start justify-between gap-4" : "mb-5 flex items-start justify-between gap-4"}>
                    <h2 className={compact ? `text-[15px] font-bold ${titleColor}` : "text-lg font-semibold text-[#26392e]"}>{title}</h2>
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className={
                            compact
                                ? `grid h-7 w-7 shrink-0 place-items-center rounded-md text-base ${closeHoverColor}`
                                : "grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg text-[#758277] hover:bg-[#f4f6f2]"
                        }
                    >
                        ×
                    </button>
                </div>
                {children}
            </div>
        </div>,
        document.body
    );
}
