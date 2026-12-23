import { createContext, useCallback, useContext, useRef, useState } from "react";
import { createPortal } from "react-dom";

const ToastContext = createContext(null);

const TONE = {
    success: { icon: "✓", accent: "#355f40", bg: "#eaf2e8" },
    error: { icon: "✕", accent: "#b91c1c", bg: "#fdecec" },
    info: { icon: "i", accent: "#2541a8", bg: "#e7edfc" }
};

let nextId = 1;

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const timers = useRef({});

    const dismiss = useCallback((id) => {
        setToasts((list) => list.filter((t) => t.id !== id));
        clearTimeout(timers.current[id]);
        delete timers.current[id];
    }, []);

    const show = useCallback(
        (message, type = "info") => {
            const id = nextId++;
            setToasts((list) => [...list, { id, message, type }]);
            timers.current[id] = setTimeout(() => dismiss(id), 3200);
            return id;
        },
        [dismiss]
    );

    const toast = {
        success: (message) => show(message, "success"),
        error: (message) => show(message, "error"),
        info: (message) => show(message, "info")
    };

    return (
        <ToastContext.Provider value={toast}>
            {children}
            {createPortal(
                <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6">
                    {toasts.map((t) => {
                        const tone = TONE[t.type] || TONE.info;
                        return (
                            <div
                                key={t.id}
                                role="status"
                                className="toast-in pointer-events-auto flex w-full max-w-xs items-start gap-2.5 rounded-xl border border-[#e9ebf1] bg-white py-2.5 pl-3 pr-2.5 shadow-lg shadow-black/5"
                            >
                                <span
                                    className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold"
                                    style={{ backgroundColor: tone.bg, color: tone.accent }}
                                >
                                    {tone.icon}
                                </span>
                                <p className="min-w-0 flex-1 text-sm leading-5 text-[#2c3752]">{t.message}</p>
                                <button
                                    onClick={() => dismiss(t.id)}
                                    aria-label="Dismiss"
                                    className="shrink-0 rounded-md px-1 text-xs text-[#a7afc0] hover:bg-[#f5f6fa] hover:text-[#6b7589]"
                                >
                                    ×
                                </button>
                            </div>
                        );
                    })}
                </div>,
                document.body
            )}
        </ToastContext.Provider>
    );
}

export function useToast() {
    return useContext(ToastContext);
}
