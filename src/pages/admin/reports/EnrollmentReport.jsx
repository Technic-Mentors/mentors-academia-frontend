import * as reportsApi from "../../../api/reports.js";
import ReportTablePage from "./ReportTablePage.jsx";

const STAT_CARDS = [
    { key: "total", label: "Total enrollments", icon: "book", color: "blue" },
    { key: "approved", label: "Approved", icon: "checkCircle", color: "green" },
    { key: "pending", label: "Pending", icon: "clock", color: "orange" },
    { key: "completed", label: "Completed", icon: "trophy", color: "purple" }
];

export default function EnrollmentReport() {
    return (
        <ReportTablePage
            title="Enrollment Report"
            description="Every enrollment, who enrolled in what and its status."
            statCards={STAT_CARDS}
            listFn={reportsApi.listEnrollments}
            exportFn={reportsApi.exportEnrollments}
            dated
        />
    );
}
