import { api } from "./client.js";
import { toFormData } from "./formData.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const listLessonResources = (lessonId) =>
    api
        .get(`/lessons/${lessonId}/resources`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListLessonResources(lessonId);
        });

export const createLessonResource = (lessonId, { file, title }) =>
    api
        .post(`/lessons/${lessonId}/resources`, toFormData({ title }, { file }), {
            headers: { "Content-Type": "multipart/form-data" }
        })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoCreateLessonResource(lessonId, { title: title || file?.name });
        });

export const deleteLessonResource = (id) =>
    api
        .delete(`/resources/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeleteLessonResource(id);
        });
