import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * A "⋮" trigger that opens a dropdown listing a row's actions, instead of
 * showing every action as its own inline button. Portals the panel to
 * document.body and positions it with the trigger's own bounding rect, so it
 * never gets clipped by a table's overflow-x-auto wrapper. Closes on outside
 * click, Escape, or scroll/resize (since a fixed-position panel can't track
 * the trigger moving under it).
 */
export default function ActionMenu({ tone = "default", label = "Actions", buttonClassName = "", children }) {
    const [open, setOpen] = useState(false);
    const [position, setPosition] = useState(null);
    const triggerRef = useRef(null);

    const toggle = (event) => {
        event.stopPropagation();
        if (open) {
            setOpen(false);
            return;
        }
        const rect = triggerRef.current.getBoundingClientRect();
        // Estimate the panel's height from its item count so it can flip
        // upward when there isn't enough room below (e.g. the last row in a
        // table), instead of overflowing past the bottom of the viewport.
        const estimatedHeight = Children.count(children) * 40 + 12;
        const spaceBelow = window.innerHeight - rect.bottom;
        const openUpward = spaceBelow < estimatedHeight + 12 && rect.top > spaceBelow;
        setPosition({
            top: openUpward ? undefined : rect.bottom + 6,
            bottom: openUpward ? window.innerHeight - rect.top + 6 : undefined,
            right: Math.max(8, window.innerWidth - rect.right)
        });
        setOpen(true);
    };

    useEffect(() => {
        if (!open) return undefined;
        const onKeyDown = (event) => {
            if (event.key === "Escape") setOpen(false);
        };
        const onScrollOrResize = () => setOpen(false);
        document.addEventListener("keydown", onKeyDown);
        window.addEventListener("scroll", onScrollOrResize, true);
        window.addEventListener("resize", onScrollOrResize);
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("scroll", onScrollOrResize, true);
            window.removeEventListener("resize", onScrollOrResize);
        };
    }, [open]);

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                onClick={toggle}
                aria-haspopup="true"
                aria-expanded={open}
                aria-label={label}
                className={`inline-grid h-8 w-8 shrink-0 place-items-center rounded-full border text-lg font-bold leading-none transition ${
                    tone === "admin"
                        ? "border-[#e4e7ec] bg-white text-[#44546b] hover:border-[#c7ccd6] hover:bg-[#f7f8fa] hover:text-[#2c3752]"
                        : "border-[#e6ece5] bg-white text-[#5c6b5e] hover:border-[#cddbc9] hover:bg-[#f5f8f3] hover:text-[#344638]"
                } ${buttonClassName}`}
            >
                ⋮
            </button>
            {open &&
                position &&
                createPortal(
                    <>
                        <button
                            type="button"
                            aria-label="Close menu"
                            className="fixed inset-0 z-40 cursor-default"
                            onClick={(event) => {
                                event.stopPropagation();
                                setOpen(false);
                            }}
                        />
                        <div
                            role="menu"
                            style={{ position: "fixed", top: position.top, bottom: position.bottom, right: position.right }}
                            className={`z-50 w-48 overflow-hidden rounded-2xl border bg-white py-1.5 shadow-xl ${
                                tone === "admin" ? "border-[#e7eaf0] divide-y divide-[#f0f1f5]" : "border-[#e7ece5] divide-y divide-[#eff2ed]"
                            }`}
                            onClick={(event) => event.stopPropagation()}
                        >
                            {Children.map(children, (child) =>
                                isValidElement(child) ? cloneElement(child, { tone, closeMenu: () => setOpen(false) }) : child
                            )}
                        </div>
                    </>,
                    document.body
                )}
        </>
    );
}

export function ActionMenuItem({ onClick, danger = false, disabled = false, tone, closeMenu, children }) {
    return (
        <button
            type="button"
            disabled={disabled}
            role="menuitem"
            onClick={(event) => {
                closeMenu?.();
                onClick?.(event);
            }}
            className={`block w-full px-4 py-2.5 text-left text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                danger
                    ? "text-rose-600 hover:bg-rose-50"
                    : tone === "admin"
                    ? "text-[#2c3752] hover:bg-[#eef1f7] hover:text-[#2541a8]"
                    : "text-[#344638] hover:bg-[#eaf2e8] hover:text-[#355f40]"
            }`}
        >
            {children}
        </button>
    );
}
