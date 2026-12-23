import { api } from "./client.js";
import { toFormData } from "./formData.js";
import { isOffline, paginate } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const listPaths = (params) =>
    api
        .get("/learning-paths", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return paginate(demoStore.demoListPaths().filter((p) => p.status === "published"), params);
        });

export const listPathsForAdmin = (params) =>
    api
        .get("/learning-paths/admin", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return paginate(demoStore.demoListPaths(), params);
        });

export const getPathBySlug = (slug) =>
    api
        .get(`/learning-paths/${slug}`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetPathBySlug(slug);
        });

export const createPath = ({ thumbnail, ...fields }) =>
    api
        .post("/learning-paths", toFormData(fields, { thumbnail }), { headers: { "Content-Type": "multipart/form-data" } })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoCreatePath(fields);
        });

export const updatePath = (id, { thumbnail, ...fields }) =>
    api
        .patch(`/learning-paths/${id}`, toFormData(fields, { thumbnail }), { headers: { "Content-Type": "multipart/form-data" } })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoUpdatePath(id, fields);
        });

export const deletePath = (id) =>
    api
        .delete(`/learning-paths/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeletePath(id);
        });

export const setPathCourses = (id, courseIds) =>
    api
        .put(`/learning-paths/${id}/courses`, { courseIds })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoSetPathCourses(id, courseIds);
        });

export const enrollInPath = (slug) =>
    api
        .post(`/learning-paths/${slug}/enroll`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoEnrollInPath(slug);
        });

export const listMyPathEnrollments = () =>
    api
        .get("/learning-paths-enrollments/me")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListMyPathEnrollments();
        });

export const listMySpecializationCertificates = () =>
    api
        .get("/specialization-certificates/me")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListMySpecializationCertificates();
        });
