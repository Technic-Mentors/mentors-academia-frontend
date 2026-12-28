import { Link } from "react-router-dom";
import usePaginatedList from "../../hooks/usePaginatedList.js";
import * as wishlistApi from "../../api/wishlist.js";
import { apiErrorMessage } from "../../api/client.js";
import { useToast } from "../../context/ToastContext.jsx";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import PageHeader from "../../components/PageHeader.jsx";
import { courseGradient, topicThumbnail } from "../../utils/courseThumbnail.js";
import Icon from "../../components/Icon.jsx";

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
            <PageHeader title="My Wishlist" subtitle="Save courses for later and never miss out!" />

            <div className="fade-up relative mb-6 grid items-center gap-6 overflow-hidden rounded-3xl border border-[#e7ece5] bg-gradient-to-br from-[#eef6ef] to-[#dff0e1] p-6 sm:p-8 md:grid-cols-[auto_1fr_auto]">
                <span className="absolute right-10 top-6 text-lg text-[#9ab59b]" aria-hidden="true">✦</span>
                <span className="absolute bottom-8 left-16 hidden text-sm text-[#9ab59b] sm:block" aria-hidden="true">✦</span>
                <img src="/assets/illustrations/wishlist.png" alt="" className="mx-auto h-36 w-36 shrink-0 sm:h-40 sm:w-40" />
                <div className="min-w-0 text-center md:text-left">
                    <h2 className="text-xl font-bold text-[#1f2e22] sm:text-2xl">
                        Keep Your <span className="text-[#355f40]">Favorites</span> Close
                    </h2>
                    <p className="mt-2 max-w-md text-sm text-[#52664f] sm:text-base">
                        Everything you've saved lives here - pick up right where you left off whenever you're ready to enroll.
                    </p>
                </div>
                <div className="mx-auto shrink-0 rounded-2xl bg-white/90 px-6 py-4 text-center shadow-sm md:mx-0">
                    <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[#eaf2e8] text-rose-500"><Icon name="heart" className="h-5 w-5" /></span>
                    <p className="mt-2 text-2xl font-bold text-[#1f2e22]">{pagination?.totalRecords ?? data.length}</p>
                    <p className="text-xs font-medium text-[#6b7a6d]">Saved Courses</p>
                </div>
            </div>

            {data.length === 0 ? (
                <EmptyState illustration="/assets/empty-states/no-courses.png" title="Nothing saved yet" subtitle="Tap the heart on any course to save it here." />
            ) : (
                <>
                <div className="mb-4 flex items-center gap-2.5">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#eaf2e8] text-[#355f40]"><Icon name="book" className="h-4 w-4" /></span>
                    <h3 className="text-sm font-bold text-[#1f2e22]">Saved for Later</h3>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {data.map((course) => {
                        const topicSrc = topicThumbnail(course);
                        return (
                        <div key={course.id} className="overflow-hidden rounded-2xl border border-[#e7ece5] bg-white">
                            <Link to={`/courses/${course.slug}`} className="block aspect-video w-full bg-[#eef2ed]">
                                {course.thumbnail_url ? (
                                    <img src={course.thumbnail_url} alt="" className="h-full w-full object-cover" />
                                ) : topicSrc ? (
                                    <img src={topicSrc} alt="" className="h-full w-full object-cover" />
                                ) : (
                                    <div className={`grid h-full w-full place-items-center bg-gradient-to-br ${courseGradient(course.id)}`}>
                                        <Icon name="book" className="h-8 w-8 opacity-90" />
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
                                        className="flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                                    >
                                        Remove
                                        <Icon name="trash" className="h-3 w-3" />
                                    </button>
                                </div>
                            </div>
                        </div>
                        );
                    })}
                </div>
                </>
            )}
            <Pagination pagination={pagination} onPageChange={setPage} onLimitChange={setLimit} />
        </div>
    );
}
