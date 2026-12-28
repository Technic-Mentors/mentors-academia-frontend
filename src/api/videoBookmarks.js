import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const listBookmarks = (lessonId) =>
    api
        .get(`/lessons/${lessonId}/bookmarks`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListBookmarks(lessonId);
        });

export const createBookmark = (lessonId, { timestampSeconds, title }) =>
    api
        .post(`/lessons/${lessonId}/bookmarks`, { timestampSeconds, title })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoCreateBookmark(lessonId, { timestampSeconds, title });
        });

export const deleteBookmark = (id) =>
    api
        .delete(`/bookmarks/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeleteBookmark(id);
        });
