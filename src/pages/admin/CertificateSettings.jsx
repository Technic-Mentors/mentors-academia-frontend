import { useEffect, useState } from "react";
import * as certificatesApi from "../../api/certificates.js";
import { apiErrorMessage } from "../../api/client.js";
import { LoadingSpinner, ErrorState } from "../../components/Feedback.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import Button from "../../components/Button.jsx";
import FormField, { adminInputClass } from "../../components/FormField.jsx";
import CertificateViewerModal from "../../components/CertificateViewerModal.jsx";

export default function CertificateSettings() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [signerName, setSignerName] = useState("");
    const [signerTitle, setSignerTitle] = useState("");
    const [signature, setSignature] = useState(null);
    const [signaturePreview, setSignaturePreview] = useState("");
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [previewing, setPreviewing] = useState(false);
    const [viewer, setViewer] = useState(null);

    const load = () => {
        setLoading(true);
        setError("");
        certificatesApi
            .getCertificateSettings()
            .then((settings) => {
                setSignerName(settings.signer_name || "");
                setSignerTitle(settings.signer_title || "");
                setSignaturePreview(settings.signature_image_url || "");
                setSignature(null);
            })
            .catch((err) => setError(apiErrorMessage(err)))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        load();
    }, []);

    useEffect(() => {
        if (!signature) return undefined;
        const objectUrl = URL.createObjectURL(signature);
        setSignaturePreview(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [signature]);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        setSaved(false);
        try {
            await certificatesApi.updateCertificateSettings({ signerName, signerTitle, signature });
            setSaved(true);
            setSignature(null);
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const handlePreview = async () => {
        setPreviewing(true);
        setError("");
        try {
            const { url, filename } = await certificatesApi.previewCertificateTemplate();
            setViewer({
                title: "Sample certificate",
                pdfUrl: url,
                downloadName: filename,
                data: { studentName: "Jordan Lee", courseTitle: "Sample Course Title", certificateNumber: "SAMPLE" }
            });
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setPreviewing(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="max-w-xl">
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Certificates", to: "/admin/certificates" }, { label: "Template settings" }]} />
            <div className="mb-5">
                <h2 className="text-2xl font-semibold tracking-tight text-[#1f2b47]">Certificate template</h2>
                <p className="mt-1 text-sm text-[#6b7589]">
                    Control who "signs" every certificate issued on the platform - the logo and layout stay fixed, but
                    the signature is yours to customize.
                </p>
            </div>

            {error && (
                <div className="mb-4">
                    <ErrorState message={error} onRetry={load} />
                </div>
            )}
            {saved && <p className="mb-4 rounded-xl bg-[#fdf1e4] px-4 py-2.5 text-sm font-medium text-[#c06a16]">Saved — new certificates will use these settings.</p>}

            <form onSubmit={submit} className="rounded-2xl border border-[#e9ebf1] bg-white p-5 sm:p-6">
                <FormField label="Signer name">
                    <input className={adminInputClass} value={signerName} onChange={(e) => setSignerName(e.target.value)} maxLength={150} required />
                </FormField>
                <FormField label="Signer title">
                    <input className={adminInputClass} value={signerTitle} onChange={(e) => setSignerTitle(e.target.value)} maxLength={150} required />
                </FormField>
                <FormField label="Signature image (optional)">
                    <div className="flex items-center gap-4">
                        <div className="grid h-16 w-32 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-[#e4e7ec] bg-[#fafbfc]">
                            {signaturePreview ? (
                                <img src={signaturePreview} alt="Signature preview" className="max-h-full max-w-full object-contain p-1" />
                            ) : (
                                <span className="text-xs text-[#9aa5b1]">No image</span>
                            )}
                        </div>
                        <input type="file" accept="image/*" onChange={(e) => setSignature(e.target.files?.[0] || null)} />
                    </div>
                    <span className="mt-1.5 block text-[11px] text-[#9aa5b1]">A transparent PNG of a handwritten signature looks best.</span>
                </FormField>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
                    <Button tone="admin" type="button" variant="secondary" onClick={handlePreview} disabled={previewing}>
                        {previewing ? "Preparing..." : "Preview sample certificate"}
                    </Button>
                    <Button tone="admin" type="submit" disabled={saving}>
                        {saving ? "Saving..." : "Save"}
                    </Button>
                </div>
            </form>

            <CertificateViewerModal
                open={Boolean(viewer)}
                onClose={() => setViewer(null)}
                title={viewer?.title}
                pdfUrl={viewer?.pdfUrl}
                downloadName={viewer?.downloadName}
                data={viewer?.data}
            />
        </div>
    );
}
