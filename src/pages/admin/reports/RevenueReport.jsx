import * as reportsApi from "../../../api/reports.js";
import ReportTablePage from "./ReportTablePage.jsx";

const STAT_CARDS = [
    { key: "revenue", label: "Total revenue", icon: "cash", color: "green", format: (v) => `Rs. ${Number(v).toLocaleString()}` },
    { key: "total", label: "Transactions", icon: "document", color: "blue" },
    { key: "approved", label: "Approved", icon: "checkCircle", color: "teal" },
    { key: "pending", label: "Pending", icon: "clock", color: "orange" }
];

export default function RevenueReport() {
    return (
        <ReportTablePage
            title="Revenue & Payment Report"
            description="Every payment submission, student, course, price and status."
            statCards={STAT_CARDS}
            listFn={reportsApi.listRevenue}
            exportFn={reportsApi.exportRevenue}
            dated
        />
    );
}
