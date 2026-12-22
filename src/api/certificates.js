import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const generateCertificates = (courseId) =>
    api
        .post(`/courses/${courseId}/certificates/generate`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGenerateCertificates(courseId);
        });

export const listMyCertificates = (params) =>
    api
        .get("/certificates/me", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListMyCertificates(params);
        });

export const listAllCertificates = (params) =>
    api
        .get("/certificates", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListAllCertificates(params);
        });
