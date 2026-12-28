import { api } from "./client.js";

/**
 * Downloads a CSV report via the authenticated axios instance (a plain
 * <a href> can't carry the Bearer token) - fetches it as a blob, then
 * triggers a normal browser download from an object URL.
 */
async function downloadCsv(path, params, filename) {
    const response = await api.get(path, { params, responseType: "blob" });
    const url = URL.createObjectURL(new Blob([response.data], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

export const exportEnrollments = (params) => downloadCsv("/reports/enrollments", params, "enrollments-report.csv");
export const exportRevenue = (params) => downloadCsv("/reports/revenue", params, "revenue-report.csv");
export const exportCoursePerformance = (params) => downloadCsv("/reports/course-performance", params, "course-performance-report.csv");
export const exportStudents = (params) => downloadCsv("/reports/students", params, "students-report.csv");
export const exportInstructors = (params) => downloadCsv("/reports/instructors", params, "instructors-report.csv");

// Paginated table listings - not offline/demo-fallback - same reasoning as
// the CSV exports themselves (see the report pages): a table of "real
// platform data" has no honest meaning against fabricated demo data. Each
// returns the raw {success, data, pagination, columns} body - usePaginatedList
// reads data/pagination itself; the page component reads columns separately.
const listFetcher = (path) => (params) => api.get(path, { params }).then((r) => r.data);

export const listEnrollments = listFetcher("/reports/enrollments/list");
export const listRevenue = listFetcher("/reports/revenue/list");
export const listCoursePerformance = listFetcher("/reports/course-performance/list");
export const listStudents = listFetcher("/reports/students/list");
export const listInstructors = listFetcher("/reports/instructors/list");
