import * as reportsApi from "../../../api/reports.js";
import ReportTablePage from "./ReportTablePage.jsx";

const STAT_CARDS = [
    { key: "total", label: "Total students", icon: "users", color: "blue" },
    { key: "total_enrollments", label: "Total enrollments", icon: "book", color: "purple" },
    { key: "completed_courses", label: "Completed courses", icon: "checkCircle", color: "green" },
    { key: "certificates_earned", label: "Certificates earned", icon: "trophy", color: "orange" }
];

export default function StudentReport() {
    return (
        <ReportTablePage
            title="Student Report"
            description="Every student with enrollment and certificate counts."
            statCards={STAT_CARDS}
            listFn={reportsApi.listStudents}
            exportFn={reportsApi.exportStudents}
            dated
        />
    );
}
