import * as reportsApi from "../../../api/reports.js";
import ReportTablePage from "./ReportTablePage.jsx";

export default function CoursePerformanceReport() {
    return (
        <ReportTablePage
            title="Course Performance Report"
            description="Every course with student counts, completions and ratings."
            image="/assets/admin/course-review.png"
            listFn={reportsApi.listCoursePerformance}
            exportFn={reportsApi.exportCoursePerformance}
            dated
        />
    );
}
