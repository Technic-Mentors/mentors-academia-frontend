import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as certificatesApi from "../../api/certificates.js";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import CertificateViewerModal from "../../components/CertificateViewerModal.jsx";
import DateRangeFilter from "../../components/DateRangeFilter.jsx";
import StatCard from "../../components/StatCard.jsx";
import Icon from "../../components/Icon.jsx";

export default function AdminCertificates() {
    const [search, setSearch] = useState("");
    const [viewer, setViewer] = useState(null);
    const [certStats, setCertStats] = useState(null);
    const fetcher = (params) => certificatesApi.listAllCertificates(params);
    const { data, pagination, isLoading, error, params, setPage, setLimit, setFilter, refetch } = usePaginatedList(fetcher, {});

    useEffect(() => {
        const monthStart = new Date();
        monthStart.setDate(1);
        const monthStartStr = monthStart.toISOString().slice(0, 10);
        Promise.all([
            certificatesApi.listAllCertificates({ limit: 1 }).then((r) => r.pagination?.totalRecords || 0),
            certificatesApi.listAllCertificates({ limit: 1, dateFrom: monthStartStr }).then((r) => r.pagination?.totalRecords || 0)
        ])
            .then(([total, thisMonth]) => setCertStats({ total, thisMonth }))
            .catch(() => {});
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => setFilter("search", search.trim() || undefined), 350);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div>
            <Breadcrumbs items={[{ label: "Dashboard", to: "/admin" }, { label: "Certificates" }]} />
            <div className="mb-4">
                <h2 className="text-lg font-bold text-[#1f2b47]">Certificates</h2>
                <p className="mt-0.5 text-xs text-[#6b7589]">
                    Every certificate issued across the platform. Students receive theirs automatically the moment
                    they finish a course.
                </p>
            </div>

            {certStats && (
                <div className="mb-4 grid grid-cols-2 gap-3 sm:max-w-xs">
                    <StatCard label="Total issued" value={certStats.total} icon={<Icon name="trophy" />} color="green" />
                    <StatCard label="This month" value={certStats.thisMonth} icon={<Icon name="clock" />} color="blue" />
                </div>
            )}

            <div className="mb-4 flex flex-wrap items-center gap-2">
                <input
                    className="min-w-0 flex-1 rounded-full border border-[#e4e7ec] bg-white px-4 py-2 text-sm text-[#44546b] outline-none placeholder:text-[#a0aaa0] focus:border-[#F69133] sm:max-w-xs"
                    placeholder="Search by student, course, or cert no..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    aria-label="Search certificates"
                />
                <DateRangeFilter dateFrom={params.dateFrom} dateTo={params.dateTo} onChange={setFilter} />
                <Link to="/admin/certificate-settings" className="ml-auto text-sm font-semibold text-[#F69133] hover:text-[#e07f22]">
                    Customize template ↗
                </Link>
            </div>

            {isLoading ? (
                <LoadingSpinner />
            ) : data.length === 0 ? (
                <EmptyState title="No certificates issued yet" subtitle="They'll show up here as soon as a student completes a course." />
            ) : (
                <div className="overflow-x-auto rounded-xl border border-[#e9ebf1] bg-white">
                    <table className="w-full min-w-[720px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-[#f0f1f5] bg-[#fafbfc] text-xs font-semibold uppercase tracking-wide text-[#8a94a6]">
                                <th className="px-5 py-3">Student</th>
                                <th className="px-5 py-3">Course</th>
                                <th className="px-5 py-3">Certificate No.</th>
                                <th className="px-5 py-3">Issued</th>
                                <th className="px-5 py-3 text-right">Document</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((cert) => (
                                <tr key={cert.id} className="border-b border-[#f0f1f5] last:border-0 hover:bg-[#fafbfc]">
                                    <td className="px-5 py-4">
                                        <p className="font-semibold text-[#2c3752]">{cert.student_name}</p>
                                        <p className="text-xs text-[#8a94a6]">{cert.student_email}</p>
                                    </td>
                                    <td className="max-w-[260px] truncate px-5 py-4 text-[#44546b]">{cert.course_title}</td>
                                    <td className="px-5 py-4">
                                        <span className="rounded-full bg-[#fdf1e4] px-2.5 py-1 text-xs font-semibold text-[#c06a16]">
                                            {cert.certificate_number}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-[#6b7589]">{new Date(cert.issued_at).toLocaleDateString()}</td>
                                    <td className="px-5 py-4 text-right">
                                        <button
                                            onClick={() =>
                                                setViewer({
                                                    title: cert.course_title,
                                                    pdfUrl: cert.pdf_url,
                                                    downloadName: `${cert.certificate_number}.pdf`,
                                                    data: {
                                                        studentName: cert.student_name,
                                                        courseTitle: cert.course_title,
                                                        certificateNumber: cert.certificate_number,
                                                        issuedAt: cert.issued_at,
                                                        verifyUrl: `${window.location.origin}/verify/${cert.certificate_number}`
                                                    }
                                                })
                                            }
                                            className="font-medium text-[#F69133] hover:text-[#e07f22]"
                                        >
                                            View certificate ↗
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />

            <CertificateViewerModal
                tone="admin"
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
