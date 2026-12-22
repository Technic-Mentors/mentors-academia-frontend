import { Link } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import { listMyEnrollments } from "../../api/enrollments.js";
import Pagination from "../../components/Pagination.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";

const STATUS_LABEL = {
    pending: "Pending approval",
    approved: "In progress",
    completed: "Completed",
    rejected: "Rejected",
    cancelled: "Cancelled"
};

export default function MyCourses() {
    const { data, pagination, isLoading, error, setPage, setLimit, refetch } = usePaginatedList(
        listMyEnrollments,
        {}
    );

    if (isLoading) return <LoadingSpinner />;
    if (error) return <ErrorState message={error} onRetry={refetch} />;
    if (data.length === 0) return <EmptyState title="You haven't enrolled in any courses yet" />;

    return (
        <div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {data.map((enrollment) => (
                    <div key={enrollment.id} className="border rounded-lg bg-white p-4">
                        <h3 className="font-semibold">{enrollment.course_title}</h3>
                        <p className="text-sm text-gray-500 mt-1">{STATUS_LABEL[enrollment.status]}</p>
                        {["approved", "completed"].includes(enrollment.status) && (
                            <Link
                                to={`/student/courses/${enrollment.id}`}
                                className="text-primary text-sm font-medium mt-2 inline-block"
                            >
                                Continue learning →
                            </Link>
                        )}
                    </div>
                ))}
            </div>
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
        </div>
    );
}
