import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import * as instructorAnalyticsApi from "../../api/instructorAnalytics.js";
import { apiErrorMessage } from "../../api/client.js";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import InstructorChip from "../../components/instructor/InstructorChip.jsx";

export default function Performance() {
    const { course } = useOutletContext();
    const [data, setData] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {
        instructorAnalyticsApi.getStudentPerformance(course.id).then(setData).catch((err) => setError(apiErrorMessage(err)));
    }, [course.id]);

    if (error) return <ErrorState message={error} />;
    if (!data) return <LoadingSpinner />;

    return (
        <div>
            <h2 className="mb-3 text-base font-semibold text-[#26392e]">Student Performance</h2>
            {data.students.length === 0 ? (
                <EmptyState title="No enrolled students yet" />
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-[#e7ece5] bg-white">
                    <table className="w-full min-w-[640px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-[#f0f2ef] bg-[#fafbf8] text-xs font-semibold uppercase tracking-wide text-[#8a948b]">
                                <th className="px-4 py-3">Student</th>
                                <th className="px-4 py-3">Lessons</th>
                                <th className="px-4 py-3">Avg Quiz</th>
                                <th className="px-4 py-3">Avg Task</th>
                                <th className="px-4 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.students.map((s) => (
                                <tr key={s.student_id} className="border-b border-[#f0f2ef] last:border-0">
                                    <td className="px-4 py-3">
                                        <p className="font-semibold text-[#344638]">{s.student_name}</p>
                                        <p className="text-xs text-[#8a948b]">{s.student_email}</p>
                                    </td>
                                    <td className="px-4 py-3 text-[#6b7589]">
                                        {s.lessons_completed}/{s.total_lessons}
                                    </td>
                                    <td className="px-4 py-3 text-[#6b7589]">{s.avg_quiz_score != null ? `${Math.round(s.avg_quiz_score)}%` : "—"}</td>
                                    <td className="px-4 py-3 text-[#6b7589]">{s.avg_task_score != null ? `${Math.round(s.avg_task_score)}%` : "—"}</td>
                                    <td className="px-4 py-3">
                                        {s.struggling ? (
                                            <InstructorChip tone="danger">Struggling</InstructorChip>
                                        ) : s.overall_avg != null ? (
                                            <InstructorChip tone="success">On track</InstructorChip>
                                        ) : (
                                            <InstructorChip tone="neutral">No data yet</InstructorChip>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {data.topics.length > 0 && (
                <div className="mt-6">
                    <h3 className="mb-3 font-medium text-[#344638]">Topic Difficulty (avg quiz score per module)</h3>
                    <div className="space-y-2">
                        {data.topics.map((topic) => (
                            <div key={topic.module_id} className="flex items-center justify-between rounded-xl border border-[#e7ece5] bg-white p-3 text-sm">
                                <span className="text-[#344638]">{topic.module_title}</span>
                                <span className="font-semibold text-[#52765b]">
                                    {topic.avg_score != null ? `${Math.round(topic.avg_score)}% avg` : "No attempts yet"}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
