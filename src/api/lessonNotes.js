import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const listLessonNotes = (lessonId) =>
    api
        .get(`/lessons/${lessonId}/notes`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListLessonNotes(lessonId);
        });

export const createLessonNote = (lessonId, body) =>
    api
        .post(`/lessons/${lessonId}/notes`, { body })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoCreateLessonNote(lessonId, body);
        });

export const updateLessonNote = (id, body) =>
    api
        .patch(`/notes/${id}`, { body })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoUpdateLessonNote(id, body);
        });

export const deleteLessonNote = (id) =>
    api
        .delete(`/notes/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeleteLessonNote(id);
        });
