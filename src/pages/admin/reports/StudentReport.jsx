import * as reportsApi from "../../../api/reports.js";
import ReportTablePage from "./ReportTablePage.jsx";

export default function StudentReport() {
    return (
        <ReportTablePage
            title="Student Report"
            description="Every student with enrollment and certificate counts."
            image="/assets/admin/users.png"
            listFn={reportsApi.listStudents}
            exportFn={reportsApi.exportStudents}
            dated
        />
    );
}
