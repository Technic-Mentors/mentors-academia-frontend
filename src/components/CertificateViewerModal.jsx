import { useEffect, useState } from "react";
import Modal from "./Modal.jsx";
import StaticCertificate from "./StaticCertificate.jsx";

/**
 * Full-screen preview of a certificate. When the real PDF is reachable it's
 * shown inline (with a download button); otherwise - offline/demo mode, or a
 * stale link from before the backend was stopped - the static reference
 * certificate design is shown instead, so there's always a real certificate
 * to look at rather than a browser error page.
 */
export default function CertificateViewerModal({ open, onClose, title, pdfUrl, downloadName, tone = "default" }) {
    const [unreachable, setUnreachable] = useState(false);

    useEffect(() => {
        setUnreachable(false);
        if (!open || !pdfUrl || pdfUrl === "#") return undefined;

        let cancelled = false;
        fetch(pdfUrl, { method: "HEAD" })
            .then((response) => {
                if (!cancelled && !response.ok) setUnreachable(true);
            })
            .catch(() => {
                if (!cancelled) setUnreachable(true);
            });
        return () => {
            cancelled = true;
        };
    }, [open, pdfUrl]);

    const isStatic = !pdfUrl || pdfUrl === "#" || unreachable;

    return (
        <Modal open={open} onClose={onClose} title={title || "Certificate"} maxWidth="max-w-5xl">
            {isStatic ? (
                <>
                    <StaticCertificate />
                    <p className="mt-3 text-center text-xs text-[#8a948b]">
                        Showing the certificate design — the real, personalized PDF is generated once the backend is running.
                    </p>
                </>
            ) : (
                <>
                    <div className="overflow-hidden rounded-2xl border border-[#e7ece5] bg-[#f5f7f3]">
                        <iframe src={pdfUrl} title={title || "Certificate"} className="aspect-[1.414] w-full" />
                    </div>
                    <div className="mt-4 flex justify-end">
                        <a
                            href={pdfUrl}
                            download={downloadName}
                            target="_blank"
                            rel="noreferrer"
                            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition ${
                                tone === "admin" ? "bg-[#2541a8] hover:bg-[#1c3488]" : "bg-[#1e3932] hover:bg-[#294b41]"
                            }`}
                        >
                            {tone === "admin" ? "Download Certificate" : "Download"} ↗
                        </a>
                    </div>
                </>
            )}
        </Modal>
    );
}
