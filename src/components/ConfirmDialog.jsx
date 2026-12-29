import Modal from "./Modal.jsx";
import Button from "./Button.jsx";

export default function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel = "Confirm", busy, tone = "default" }) {
    return (
        <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-sm" tone={tone}>
            {description && <p className="text-sm text-[#657368]">{description}</p>}
            <div className="mt-6 flex justify-end gap-2">
                <Button tone={tone} variant="secondary" onClick={onClose} disabled={busy}>
                    Cancel
                </Button>
                <Button tone={tone} variant="danger" onClick={onConfirm} disabled={busy}>
                    {busy ? "Please wait..." : confirmLabel}
                </Button>
            </div>
        </Modal>
    );
}
