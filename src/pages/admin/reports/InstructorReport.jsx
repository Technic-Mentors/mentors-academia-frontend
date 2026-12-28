import * as reportsApi from "../../../api/reports.js";
import ReportTablePage from "./ReportTablePage.jsx";

export default function InstructorReport() {
    return (
        <ReportTablePage
            title="Instructor Report"
            description="Every instructor with course, student and revenue totals."
            image="/assets/admin/instructor-applications.png"
            listFn={reportsApi.listInstructors}
            exportFn={reportsApi.exportInstructors}
            dated
        />
    );
}
