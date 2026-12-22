import { useEffect, useState } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import { listMyCertificates, previewCertificate } from "../../api/certificates.js";
import { listMyEnrollments } from "../../api/enrollments.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { apiErrorMessage } from "../../api/client.js";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import CertificateViewerModal from "../../components/CertificateViewerModal.jsx";

export default function Certificates() {
    const { user } = useAuth();
    const { data, pagination, isLoading, error, setPage, setLimit, refetch } = usePaginatedList(
        listMyCertificates,
        {}
    );
    const [inProgress, setInProgress] = useState([]);
    const [loadingId, setLoadingId] = useState(null);
    const [downloadError, setDownloadError] = useState("");
    const [viewer, setViewer] = useState(null); // { title, pdfUrl, downloadName, data }

    useEffect(() => {
        listMyEnrollments({ page: 1, limit: 50 })
            .then((r) => setInProgress((r.data || []).filter((e) => e.status === "approved")))
            .catch(() => {});
    }, []);

    const openEarned = (cert) => {
        setViewer({
            title: cert.course_title,
            pdfUrl: cert.pdf_url,
            downloadName: `${cert.certificate_number}.pdf`,
            data: {
                studentName: user?.name,
                courseTitle: cert.course_title,
                certificateNumber: cert.certificate_number,
                issuedAt: cert.issued_at,
                verifyUrl: `${window.location.origin}/verify/${cert.certificate_number}`
            }
        });
    };

    const handlePreview = async (enrollment) => {
        setLoadingId(enrollment.course_id);
        setDownloadError("");
        try {
            const { url, filename } = await previewCertificate(enrollment.course_id);
            setViewer({
                title: `${enrollment.course_title} (sample)`,
                pdfUrl: url,
                downloadName: filename,
                data: {
                    studentName: user?.name,
                    courseTitle: enrollment.course_title,
                    certificateNumber: "PREVIEW"
                }
            });
        } catch (err) {
            setDownloadError(apiErrorMessage(err));
        } finally {
            setLoadingId(null);
        }
    };

    if (isLoading) return <LoadingSpinner />;
    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div>
            <div className="mb-6">
                <p className="text-xs font-bold uppercase tracking-[.18em] text-[#71927b]">Your achievements</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#26392e]">Certificates</h2>
                <p className="mt-1 text-sm text-[#7b877d]">
                    Issued automatically the moment you finish a course. Keep them — you can download them anytime.
                </p>
            </div>

            {data.length === 0 ? (
                <EmptyState title="No certificates yet" subtitle="Complete a course and yours will show up here." />
            ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                    {data.map((cert) => (
                        <button
                            key={cert.id}
                            onClick={() => openEarned(cert)}
                            className="group flex items-start gap-4 rounded-3xl border border-[#e7ece5] bg-white p-5 text-left transition hover:-translate-y-1 hover:border-[#d5e0d5] hover:shadow-xl hover:shadow-[#263f31]/[.06]"
                        >
                            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#eaf2e8] text-xl text-[#528067]">
                                🎓
                            </div>
                            <div className="min-w-0">
                                <p className="truncate font-semibold text-[#344638]">{cert.course_title}</p>
                                <p className="mt-1 text-xs text-[#8a948b]">
                                    Certificate No. {cert.certificate_number}
                                </p>
                                <p className="mt-0.5 text-xs text-[#8a948b]">
                                    Issued {new Date(cert.issued_at).toLocaleDateString()}
                                </p>
                                <span className="mt-3 inline-flex text-xs font-semibold text-[#52765b] group-hover:underline">
                                    View certificate ↗
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />

            {inProgress.length > 0 && (
                <div className="mt-10">
                    <p className="text-xs font-bold uppercase tracking-[.18em] text-[#71927b]">Still working on it</p>
                    <h3 className="mt-2 text-lg font-semibold text-[#344638]">Preview what you're working towards</h3>
                    <p className="mt-1 text-sm text-[#7b877d]">
                        A full preview of the modern certificate you'll earn once you finish the course (and pass any
                        quizzes) - with your own name on it.
                    </p>
                    {downloadError && <p className="mt-3 text-sm font-medium text-rose-600">{downloadError}</p>}
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        {inProgress.map((enrollment) => (
                            <div
                                key={enrollment.id}
                                className="flex items-start gap-4 rounded-3xl border border-dashed border-[#d5e0d5] bg-[#fbfcfa] p-5"
                            >
                                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#eef1ec] text-xl text-[#8a9b8c]">
                                    🎓
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold text-[#344638]">{enrollment.course_title}</p>
                                    <p className="mt-1 text-xs text-[#8a948b]">Not yet completed</p>
                                    <button
                                        onClick={() => handlePreview(enrollment)}
                                        disabled={loadingId === enrollment.course_id}
                                        className="mt-3 text-xs font-semibold text-[#52765b] hover:underline disabled:opacity-60"
                                    >
                                        {loadingId === enrollment.course_id ? "Preparing..." : "Preview certificate ↗"}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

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
