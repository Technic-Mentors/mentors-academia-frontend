import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const listAnnouncements = (courseId) =>
    api
        .get(`/courses/${courseId}/announcements`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListAnnouncements(courseId);
        });

export const createAnnouncement = (courseId, { title, message }) =>
    api
        .post(`/courses/${courseId}/announcements`, { title, message })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoCreateAnnouncement(courseId, { title, message });
        });

export const deleteAnnouncement = (id) =>
    api
        .delete(`/announcements/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeleteAnnouncement(id);
        });
