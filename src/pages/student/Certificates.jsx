import { useEffect, useState } from "react";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import { listMyCertificates, previewCertificate } from "../../api/certificates.js";
import { listMyEnrollments } from "../../api/enrollments.js";
import { listMySpecializationCertificates } from "../../api/learningPaths.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { apiErrorMessage } from "../../api/client.js";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import CertificateViewerModal from "../../components/CertificateViewerModal.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import { courseGradient, topicThumbnail } from "../../utils/courseThumbnail.js";
import Icon from "../../components/Icon.jsx";

export default function Certificates() {
    const { user } = useAuth();
    const { data, pagination, isLoading, error, setPage, setLimit, refetch } = usePaginatedList(
        listMyCertificates,
        {}
    );
    const [inProgress, setInProgress] = useState([]);
    const [specCerts, setSpecCerts] = useState([]);
    const [loadingId, setLoadingId] = useState(null);
    const [downloadError, setDownloadError] = useState("");
    const [viewer, setViewer] = useState(null); // { title, pdfUrl, downloadName, data }

    useEffect(() => {
        listMyEnrollments({ page: 1, limit: 50 })
            .then((r) => setInProgress((r.data || []).filter((e) => e.status === "approved")))
            .catch(() => {});
        listMySpecializationCertificates().then(setSpecCerts).catch(() => {});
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

    const openSpecialization = (cert) => {
        setViewer({
            title: cert.path_title,
            pdfUrl: cert.pdf_url,
            downloadName: `${cert.certificate_number}.pdf`,
            data: {
                studentName: user?.name,
                courseTitle: cert.path_title,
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
            <PageHeader
                title="My Certificates"
                subtitle="Issued automatically the moment you finish a course. Keep them — you can download them anytime."
            />

            <div className="fade-up relative mb-6 grid items-center gap-6 overflow-hidden rounded-3xl border border-[#e8d9a8] bg-gradient-to-br from-[#fdf8ec] to-[#f8edcf] p-6 sm:p-8 md:grid-cols-[auto_1fr_auto]">
                <span className="absolute right-10 top-6 text-lg text-[#d9bf6e]" aria-hidden="true">✦</span>
                <span className="absolute bottom-8 left-16 hidden text-sm text-[#d9bf6e] sm:block" aria-hidden="true">✦</span>
                <img src="/assets/illustrations/certificates.png" alt="" className="mx-auto h-36 w-36 shrink-0 sm:h-40 sm:w-40" />
                <div className="min-w-0 text-center md:text-left">
                    <h2 className="text-xl font-bold text-[#5a4a1f] sm:text-2xl">
                        Celebrate Every <span className="text-[#a6821f]">Milestone</span>
                    </h2>
                    <p className="mt-2 max-w-md text-sm text-[#8a7b4a] sm:text-base">
                        Each certificate is personalized with your name and ready to download the moment you earn it.
                    </p>
                </div>
                <div className="mx-auto shrink-0 rounded-2xl bg-white/90 px-6 py-4 text-center shadow-sm md:mx-0">
                    <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[#fdf1e4] text-[#c06a16]"><Icon name="graduationCap" className="h-5 w-5" /></span>
                    <p className="mt-2 text-2xl font-bold text-[#5a4a1f]">{pagination?.totalRecords ?? data.length}</p>
                    <p className="text-xs font-medium text-[#8a7b4a]">Earned</p>
                </div>
            </div>

            {data.length === 0 ? (
                <EmptyState illustration="/assets/empty-states/no-courses.png" title="No certificates yet" subtitle="Complete a course and yours will show up here." />
            ) : (
                <>
                <div className="mb-4 flex items-center gap-2.5">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#fdf1e4] text-[#c06a16]"><Icon name="trophy" className="h-4 w-4" /></span>
                    <h3 className="text-sm font-bold text-[#1f2e22]">Your Achievements</h3>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {data.map((cert) => (
                        <button
                            key={cert.id}
                            onClick={() => openEarned(cert)}
                            className="group relative overflow-hidden rounded-2xl border border-[#e8d9a8] bg-[#fdf8ec] p-5 text-left transition hover:-translate-y-1 hover:shadow-xl hover:shadow-[#a6821f]/[.08]"
                        >
                            <img src="/assets/certificates/seal.png" alt="" className="absolute -right-2 -top-2 h-14 w-14 opacity-95" aria-hidden="true" />
                            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-[#d9bf6e] bg-white text-[#c06a16]">
                                <Icon name="graduationCap" className="h-5 w-5" />
                            </div>
                            <div className="mt-3 min-w-0">
                                <p className="truncate font-semibold text-[#5a4a1f]">{cert.course_title}</p>
                                <p className="mt-1 text-xs text-[#a6821f]">
                                    Cert No. {cert.certificate_number}
                                </p>
                                <p className="mt-0.5 text-xs text-[#a6821f]">
                                    Issued {new Date(cert.issued_at).toLocaleDateString()}
                                </p>
                                <span className="mt-3 inline-flex text-xs font-semibold text-[#8a6a1a] group-hover:underline">
                                    View certificate ↗
                                </span>
                            </div>
                        </button>
                    ))}
                </div>
                </>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />

            {specCerts.length > 0 && (
                <div className="mt-10">
                    <p className="text-xs font-bold uppercase tracking-[.18em] text-[#71927b]">Specializations</p>
                    <h3 className="mt-2 text-lg font-semibold text-[#344638]">Combined certificates</h3>
                    <p className="mt-1 text-sm text-[#7b877d]">Issued when you finish every course in a learning path.</p>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {specCerts.map((cert) => (
                            <button
                                key={cert.id}
                                onClick={() => openSpecialization(cert)}
                                className="group relative overflow-hidden rounded-2xl border border-[#e8d9a8] bg-[#fdf8ec] p-5 text-left transition hover:-translate-y-1 hover:shadow-xl hover:shadow-[#a6821f]/[.08]"
                            >
                                <img src="/assets/certificates/seal.png" alt="" className="absolute -right-2 -top-2 h-14 w-14 opacity-95" aria-hidden="true" />
                                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-[#d9bf6e] bg-white text-[#c06a16]"><Icon name="trophy" className="h-5 w-5" /></div>
                                <div className="mt-3 min-w-0">
                                    <p className="truncate font-semibold text-[#5a4a1f]">{cert.path_title}</p>
                                    <p className="mt-1 text-xs text-[#a6821f]">Cert No. {cert.certificate_number}</p>
                                    <p className="mt-0.5 text-xs text-[#a6821f]">Issued {new Date(cert.issued_at).toLocaleDateString()}</p>
                                    <span className="mt-3 inline-flex text-xs font-semibold text-[#8a6a1a] group-hover:underline">
                                        View certificate ↗
                                    </span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {inProgress.length > 0 && (
                <div className="mt-10">
                    <h3 className="flex items-center gap-2 text-lg font-semibold text-[#344638]">
                        <Icon name="clock" className="h-4 w-4" /> In-Progress Certificates
                    </h3>
                    <p className="mt-1 text-sm text-[#7b877d]">
                        A full preview of the modern certificate you'll earn once you finish the course (and pass any
                        quizzes) - with your own name on it.
                    </p>
                    {downloadError && <p className="mt-3 text-sm font-medium text-rose-600">{downloadError}</p>}
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        {inProgress.map((enrollment) => {
                            const topicSrc = topicThumbnail({ title: enrollment.course_title });
                            return (
                            <div
                                key={enrollment.id}
                                className="flex items-center gap-4 rounded-2xl border border-[#e7ece5] bg-white p-3"
                            >
                                <div className={`grid h-16 w-24 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-2xl ${courseGradient(enrollment.course_id)}`}>
                                    {enrollment.thumbnail_url ? (
                                        <img src={enrollment.thumbnail_url} alt="" className="h-full w-full rounded-xl object-cover" />
                                    ) : topicSrc ? (
                                        <img src={topicSrc} alt="" className="h-full w-full rounded-xl object-cover" />
                                    ) : (
                                        <Icon name="graduationCap" className="h-6 w-6 opacity-90" />
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold text-[#344638]">{enrollment.course_title}</p>
                                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#eef2ed]">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-[#7fae87] to-[#355f40]"
                                            style={{ width: `${enrollment.percent_complete || 0}%` }}
                                        />
                                    </div>
                                    <button
                                        onClick={() => handlePreview(enrollment)}
                                        disabled={loadingId === enrollment.course_id}
                                        className="mt-2 text-xs font-semibold text-[#52765b] hover:underline disabled:opacity-60"
                                    >
                                        {loadingId === enrollment.course_id ? "Preparing..." : "Preview certificate ↗"}
                                    </button>
                                </div>
                            </div>
                            );
                        })}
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
