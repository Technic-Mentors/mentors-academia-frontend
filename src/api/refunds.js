import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const requestRefund = (enrollmentId, reason) =>
    api
        .post(`/enrollments/${enrollmentId}/refund-request`, { reason })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoRequestRefund(enrollmentId, reason);
        });

export const listMyRefundRequests = () =>
    api
        .get("/refund-requests/mine")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListMyRefundRequests();
        });

export const listRefundRequests = (params) =>
    api
        .get("/refund-requests", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListRefundRequests(params);
        });

export const approveRefundRequest = (id) =>
    api
        .patch(`/refund-requests/${id}/approve`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoApproveRefundRequest(id);
        });

export const rejectRefundRequest = (id, reason) =>
    api
        .patch(`/refund-requests/${id}/reject`, { reason })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoRejectRefundRequest(id, reason);
        });
