import { Link } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as wishlistApi from "../../api/wishlist.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import Breadcrumbs from "../../components/Breadcrumbs.jsx";
import { courseGradient } from "../../utils/courseThumbnail.js";

export default function Wishlist() {
    const { data, pagination, isLoading, error, setPage, setLimit, refetch } = usePaginatedList(wishlistApi.listMyWishlist, {});
    const toast = useToast();

    const remove = async (courseId) => {
        try {
            await wishlistApi.removeFromWishlist(courseId);
            refetch();
            toast.success("Removed from wishlist");
        } catch (err) {
            toast.error(apiErrorMessage(err));
        }
    };

    if (isLoading) return <LoadingSpinner />;
    if (error) return <ErrorState message={error} onRetry={refetch} />;

    return (
        <div>
            <Breadcrumbs items={[{ label: "Dashboard", to: "/student" }, { label: "Wishlist" }]} />
            <div className="mb-6">
                <h2 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-[#344638]">
                    <span className="text-rose-500">♥</span> My Wishlist
                </h2>
                <p className="mt-1 text-sm text-[#6b7589]">Save courses for later and never miss out!</p>
            </div>

            {data.length === 0 ? (
                <EmptyState title="Nothing saved yet" subtitle="Tap the heart on any course to save it here." />
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {data.map((course) => (
                        <div key={course.id} className="overflow-hidden rounded-2xl border border-[#e7ece5] bg-white">
                            <Link to={`/courses/${course.slug}`} className="block aspect-video w-full bg-[#eef2ed]">
                                {course.thumbnail_url ? (
                                    <img src={course.thumbnail_url} alt="" className="h-full w-full object-cover" />
                                ) : (
                                    <div className={`grid h-full w-full place-items-center bg-gradient-to-br text-3xl ${courseGradient(course.id)}`}>
                                        <span className="opacity-90">📚</span>
                                    </div>
                                )}
                            </Link>
                            <div className="p-4">
                                <Link to={`/courses/${course.slug}`} className="font-semibold text-[#344638] hover:text-[#1f3528]">
                                    {course.title}
                                </Link>
                                <p className="mt-1 text-xs text-[#8a948b] capitalize">{course.level || "All levels"}</p>
                                <div className="mt-3 flex items-center justify-between">
                                    {Number(course.price) > 0 ? (
                                        <p className="text-sm font-bold text-[#344638]">${Number(course.price).toLocaleString()}</p>
                                    ) : (
                                        <span className="text-xs font-semibold text-[#52765b]">Free</span>
                                    )}
                                    <button
                                        onClick={() => remove(course.id)}
                                        className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                                    >
                                        Remove 🗑
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
        </div>
    );
}
