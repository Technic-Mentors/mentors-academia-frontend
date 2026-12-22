import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const listCategories = () =>
    api
        .get("/categories")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListCategories();
        });

export const createCategory = (payload) =>
    api
        .post("/categories", payload)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoCreateCategory(payload);
        });

export const updateCategory = (id, payload) =>
    api
        .patch(`/categories/${id}`, payload)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoUpdateCategory(id, payload);
        });

export const deleteCategory = (id) =>
    api
        .delete(`/categories/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeleteCategory(id);
        });
