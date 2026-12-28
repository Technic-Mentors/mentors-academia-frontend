import * as reportsApi from "../../../api/reports.js";
import ReportTablePage from "./ReportTablePage.jsx";

export default function RevenueReport() {
    return (
        <ReportTablePage
            title="Revenue & Payment Report"
            description="Every payment submission, student, course, price and status."
            image="/assets/admin/payments.png"
            listFn={reportsApi.listRevenue}
            exportFn={reportsApi.exportRevenue}
            dated
        />
    );
}
