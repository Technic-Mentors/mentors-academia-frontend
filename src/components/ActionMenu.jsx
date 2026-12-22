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
        setPosition({ top: rect.bottom + 6, right: Math.max(8, window.innerWidth - rect.right) });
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
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-lg leading-none transition ${
                    tone === "admin" ? "text-[#6b7589] hover:bg-[#f7f8fa] hover:text-[#2c3752]" : "text-[#8a948b] hover:bg-[#f5f8f3] hover:text-[#344638]"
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
                            style={{ position: "fixed", top: position.top, right: position.right }}
                            className={`z-50 w-44 overflow-hidden rounded-2xl border bg-white py-1.5 shadow-xl ${
                                tone === "admin" ? "border-[#e7eaf0]" : "border-[#e7ece5]"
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
            className={`block w-full px-4 py-2.5 text-left text-sm transition disabled:cursor-not-allowed disabled:opacity-50 ${
                danger ? "text-rose-600 hover:bg-rose-50" : tone === "admin" ? "text-[#2c3752] hover:bg-[#f7f8fa]" : "text-[#344638] hover:bg-[#f5f8f3]"
            }`}
        >
            {children}
        </button>
    );
}
