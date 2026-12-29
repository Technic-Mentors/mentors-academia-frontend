import * as reportsApi from "../../../api/reports.js";
import ReportTablePage from "./ReportTablePage.jsx";

const STAT_CARDS = [
    { key: "total", label: "Total instructors", icon: "users", color: "blue" },
    { key: "total_courses", label: "Total courses", icon: "book", color: "purple" },
    { key: "total_students", label: "Total students", icon: "graduationCap", color: "teal" },
    { key: "total_revenue", label: "Total revenue", icon: "cash", color: "green", format: (v) => `Rs. ${Number(v).toLocaleString()}` }
];

export default function InstructorReport() {
    return (
        <ReportTablePage
            title="Instructor Report"
            description="Every instructor with course, student and revenue totals."
            statCards={STAT_CARDS}
            listFn={reportsApi.listInstructors}
            exportFn={reportsApi.exportInstructors}
            dated
        />
    );
}
