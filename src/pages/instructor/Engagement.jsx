import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import * as instructorAnalyticsApi from "../../api/instructorAnalytics.js";
import { apiErrorMessage } from "../../api/client.js";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import TrendChart from "../../components/TrendChart.jsx";

export default function Engagement() {
    const { course } = useOutletContext();
    const [data, setData] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        instructorAnalyticsApi.getCourseEngagement(course.id).then(setData).catch((err) => setError(apiErrorMessage(err)));
    }, [course.id]);

    if (error) return <ErrorState message={error} />;
    if (!data) return <LoadingSpinner />;

    const dropOffLesson = data.lessons.length > 1
        ? data.lessons.reduce((worst, l, i) => {
              if (i === 0) return worst;
              const drop = data.lessons[i - 1].completion_rate - l.completion_rate;
              return drop > (worst?.drop || 0) ? { ...l, drop } : worst;
          }, null)
        : null;

    return (
        <div>
            <h2 className="mb-3 text-base font-semibold text-[#26392e]">Engagement Overview</h2>
            <div className="mb-5 grid grid-cols-2 gap-3 sm:max-w-sm">
                <div className="rounded-xl border border-[#e7ece5] bg-white p-3 text-center">
                    <p className="text-lg font-bold text-[#26392e]">{data.summary.enrolledCount}</p>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8a948b]">Enrolled</p>
                </div>
                <div className="rounded-xl border border-[#e7ece5] bg-white p-3 text-center">
                    <p className="text-lg font-bold text-[#26392e]">{data.summary.avgMinutes}m</p>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#8a948b]">Avg. study time</p>
                </div>
            </div>

            {data.enrollmentTrend.length > 0 && (
                <div className="mb-6 rounded-2xl border border-[#e7ece5] bg-white p-5">
                    <h3 className="mb-3 font-medium text-[#344638]">Enrollments (last 30 days)</h3>
                    <TrendChart data={data.enrollmentTrend} xKey="day" yKey="count" color="#355f40" />
                </div>
            )}

            <h3 className="mb-3 font-medium text-[#344638]">Lesson Completion Rate</h3>
            {data.lessons.length === 0 ? (
                <EmptyState title="No published lessons yet" />
            ) : (
                <div className="space-y-2.5">
                    {data.lessons.map((lesson) => (
                        <div key={lesson.lesson_id} className={`rounded-xl border p-3 ${dropOffLesson?.lesson_id === lesson.lesson_id ? "border-rose-200 bg-rose-50" : "border-[#e7ece5] bg-white"}`}>
                            <div className="mb-1.5 flex items-center justify-between text-sm">
                                <span className="truncate font-medium text-[#344638]">{lesson.title}</span>
                                <span className="shrink-0 font-semibold text-[#52765b]">{lesson.completion_rate}%</span>
                            </div>
                            <div className="h-2 overflow-hidden rounded-full bg-[#f1f3f8]">
                                <div className="h-full rounded-full bg-[#355f40]" style={{ width: `${lesson.completion_rate}%` }} />
                            </div>
                            {dropOffLesson?.lesson_id === lesson.lesson_id && (
                                <p className="mt-1.5 text-xs font-semibold text-rose-600">Biggest drop-off point</p>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
