import usePaginatedList from "../../hooks/usePaginatedList.js";
import { listMyCertificates } from "../../api/certificates.js";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";

export default function Certificates() {
    const { data, pagination, isLoading, error, setPage, setLimit, refetch } = usePaginatedList(
        listMyCertificates,
        {}
    );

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
                        <a
                            key={cert.id}
                            href={cert.pdf_url}
                            target="_blank"
                            rel="noreferrer"
                            className="group flex items-start gap-4 rounded-3xl border border-[#e7ece5] bg-white p-5 transition hover:-translate-y-1 hover:border-[#d5e0d5] hover:shadow-xl hover:shadow-[#263f31]/[.06]"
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
                                    Download ↗
                                </span>
                            </div>
                        </a>
                    ))}
                </div>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
        </div>
    );
}
