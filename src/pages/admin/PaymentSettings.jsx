import { useEffect, useState } from "react";
import * as paymentsApi from "../../api/payments.js";
import { apiErrorMessage } from "../../api/client.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { LoadingSpinner, ErrorState } from "../../components/Feedback.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import Button from "../../components/Button.jsx";
import FormField, { adminInputClass } from "../../components/FormField.jsx";

export default function PaymentSettings() {
    const { user } = useAuth();
    const isSuperAdmin = user?.role === "super_admin";
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [bankDetails, setBankDetails] = useState("");
    const [qr, setQr] = useState(null);
    const [qrPreview, setQrPreview] = useState("");
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);

    const load = () => {
        setLoading(true);
        setError("");
        paymentsApi
            .getPaymentSettings()
            .then((settings) => {
                setBankDetails(settings.bank_details || "");
                setQrPreview(settings.qr_image_url || "");
                setQr(null);
            })
            .catch((err) => setError(apiErrorMessage(err)))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        load();
    }, []);

    useEffect(() => {
        if (!qr) return undefined;
        const objectUrl = URL.createObjectURL(qr);
        setQrPreview(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [qr]);

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        setSaved(false);
        try {
            await paymentsApi.updatePaymentSettings({ bankDetails, qr });
            setSaved(true);
            setQr(null);
        } catch (err) {
            setError(apiErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="max-w-xl">
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Payments", to: "/admin/payments" }, { label: "Payment settings" }]} />
            <div className="mb-5">
                <h2 className="text-2xl font-semibold tracking-tight text-[#1f2b47]">Payment settings</h2>
                <p className="mt-1 text-sm text-[#6b7589]">
                    These bank details and QR code are shown to students enrolling in a paid course, so they know how to
                    pay before uploading their proof of payment.
                </p>
            </div>

            {error && (
                <div className="mb-4">
                    <ErrorState message={error} onRetry={load} />
                </div>
            )}
            {saved && <p className="mb-4 rounded-xl bg-[#fdf1e4] px-4 py-2.5 text-sm font-medium text-[#c06a16]">Saved — new payments will show these details.</p>}
            {!isSuperAdmin && (
                <p className="mb-4 rounded-xl bg-[#fdf1e4] px-4 py-2.5 text-sm font-medium text-[#c06a16]">
                    Only a super admin can edit payment settings - you can still view them below.
                </p>
            )}

            <form onSubmit={submit} className="rounded-2xl border border-[#e9ebf1] bg-white p-5 sm:p-6">
                <FormField label="Bank details">
                    <textarea
                        className={adminInputClass}
                        rows={5}
                        value={bankDetails}
                        onChange={(e) => setBankDetails(e.target.value)}
                        disabled={!isSuperAdmin}
                        placeholder={"Account title: Mentors Academia\nBank: Example Bank\nAccount number: 0000-0000-0000\nIBAN: PK00EXAM0000000000000000"}
                    />
                </FormField>
                <FormField label="QR code (optional)">
                    <div className="flex items-center gap-4">
                        <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-[#e4e7ec] bg-[#fafbfc]">
                            {qrPreview ? (
                                <img src={qrPreview} alt="QR code preview" className="max-h-full max-w-full object-contain p-1" />
                            ) : (
                                <span className="text-xs text-[#9aa5b1]">No image</span>
                            )}
                        </div>
                        <input type="file" accept="image/*" disabled={!isSuperAdmin} onChange={(e) => setQr(e.target.files?.[0] || null)} />
                    </div>
                </FormField>

                {isSuperAdmin && (
                    <div className="mt-6 flex justify-end">
                        <Button tone="admin" type="submit" disabled={saving}>
                            {saving ? "Saving..." : "Save"}
                        </Button>
                    </div>
                )}
            </form>
        </div>
    );
}
