import * as reportsApi from "../../../api/reports.js";
import ReportTablePage from "./ReportTablePage.jsx";

const STAT_CARDS = [
    { key: "total", label: "Total courses", icon: "book", color: "blue" },
    { key: "published", label: "Published", icon: "checkCircle", color: "green" },
    { key: "total_students", label: "Total students", icon: "users", color: "purple" },
    { key: "avg_rating", label: "Avg rating", icon: "star", color: "orange", format: (v) => Number(v).toFixed(1) }
];

export default function CoursePerformanceReport() {
    return (
        <ReportTablePage
            title="Course Performance Report"
            description="Every course with student counts, completions and ratings."
            statCards={STAT_CARDS}
            listFn={reportsApi.listCoursePerformance}
            exportFn={reportsApi.exportCoursePerformance}
            dated
        />
    );
}
