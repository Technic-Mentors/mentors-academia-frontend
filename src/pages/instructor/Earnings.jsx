import { useEffect, useState } from "react";
import * as paymentsApi from "../../api/payments.js";
import { apiErrorMessage } from "../../api/client.js";
import { LoadingSpinner, ErrorState, EmptyState } from "../../components/Feedback.jsx";
import StatCard from "../../components/StatCard.jsx";
import Icon from "../../components/Icon.jsx";

export default function Earnings() {
    const [data, setData] = useState(null);
    const [error, setError] = useState("");

    const load = () => {
        setError("");
        paymentsApi.getMyEarnings().then(setData).catch((err) => setError(apiErrorMessage(err)));
    };

    useEffect(load, []);

    if (error) return <ErrorState message={error} onRetry={load} />;
    if (!data) return <LoadingSpinner />;

    return (
        <div>
            <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-[.18em] text-[#71927b]">Your revenue</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#26392e]">Earnings</h2>
                <p className="mt-1 text-sm text-[#7b877d]">You keep 100% of what students pay for your paid courses.</p>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-3 sm:max-w-md">
                <StatCard label="Total revenue" value={`Rs. ${data.totals.revenue.toLocaleString()}`} icon={<Icon name="cash" />} color="green" />
                <StatCard label="Paid students" value={data.totals.paidEnrollments} icon={<Icon name="graduationCap" />} color="blue" />
            </div>

            {data.courses.length === 0 ? (
                <EmptyState title="No paid enrollments yet" subtitle="Once a student's payment is approved for one of your paid courses, it shows up here." />
            ) : (
                <div className="overflow-hidden rounded-xl border border-[#e7ece5] bg-white">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b border-[#f0f2ef] bg-[#fafbf8] text-xs font-semibold uppercase tracking-wide text-[#8a948b]">
                                <th className="px-5 py-3">Course</th>
                                <th className="px-5 py-3">Paid students</th>
                                <th className="px-5 py-3 text-right">Revenue</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.courses.map((course) => (
                                <tr key={course.course_id} className="border-b border-[#f0f2ef] last:border-0">
                                    <td className="px-5 py-4 font-semibold text-[#344638]">{course.title}</td>
                                    <td className="px-5 py-4 text-[#6b7589]">{course.paid_enrollments}</td>
                                    <td className="px-5 py-4 text-right font-semibold text-[#244438]">Rs. {Number(course.revenue).toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
