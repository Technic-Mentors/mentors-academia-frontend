import * as reportsApi from "../../../api/reports.js";
import ReportTablePage from "./ReportTablePage.jsx";

export default function EnrollmentReport() {
    return (
        <ReportTablePage
            title="Enrollment Report"
            description="Every enrollment, who enrolled in what and its status."
            image="/assets/admin/admin-overview.png"
            listFn={reportsApi.listEnrollments}
            exportFn={reportsApi.exportEnrollments}
            dated
        />
    );
}
