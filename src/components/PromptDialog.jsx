import { useState, useEffect } from "react";
import Modal from "./Modal.jsx";
import Button from "./Button.jsx";
import { inputClass, adminInputClass } from "./FormField.jsx";

/**
 * Replaces window.prompt() for "reason for rejecting / sending back" actions
 * with an in-app modal, matching the rest of the dashboard's design system.
 */
export default function PromptDialog({ open, onClose, onSubmit, title, label, required = false, busy, tone = "default" }) {
    const [value, setValue] = useState("");

    useEffect(() => {
        if (open) setValue("");
    }, [open]);

    const submit = (event) => {
        event.preventDefault();
        onSubmit(value.trim() || undefined);
    };

    return (
        <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md" tone={tone}>
            <form onSubmit={submit}>
                <label className="block">
                    <span className="mb-2 block text-sm font-semibold text-[#46564a]">{label}</span>
                    <textarea
                        className={tone === "admin" ? adminInputClass : inputClass}
                        placeholder={tone === "admin" ? "Reason for rejection..." : undefined}
                        rows={4}
                        value={value}
                        onChange={(e) => setValue(e.target.value)}
                        required={required}
                        maxLength={500}
                        autoFocus
                    />
                </label>
                <div className="mt-6 flex justify-end gap-2">
                    <Button tone={tone} type="button" variant="secondary" onClick={onClose} disabled={busy}>
                        Cancel
                    </Button>
                    <Button tone={tone} type="submit" disabled={busy}>
                        {busy ? "Submitting..." : "Submit"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
