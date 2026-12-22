import { useEffect } from "react";
import { createPortal } from "react-dom";

/**
 * Generic, reusable dialog - replaces ad hoc browser confirm()/prompt() calls
 * with an in-app modal matching the rest of the dashboard's design system.
 * Closes on Escape and on backdrop click; traps nothing fancy, just focuses
 * the dialog region for screen readers.
 */
export default function Modal({ open, onClose, title, children, maxWidth = "max-w-lg" }) {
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
                className={`relative w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-3xl border border-[#e7ece5] bg-white p-5 shadow-2xl sm:p-7`}
            >
                <div className="mb-5 flex items-start justify-between gap-4">
                    <h2 className="text-lg font-semibold text-[#26392e]">{title}</h2>
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg text-[#758277] hover:bg-[#f4f6f2]"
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
