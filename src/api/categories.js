import { api } from "./client.js";
import { toFormData } from "./formData.js";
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

export const createCategory = ({ image, ...fields }) =>
    api
        .post("/categories", toFormData(fields, { image }), { headers: { "Content-Type": "multipart/form-data" } })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoCreateCategory(fields);
        });

export const updateCategory = (id, { image, ...fields }) =>
    api
        .patch(`/categories/${id}`, toFormData(fields, { image }), { headers: { "Content-Type": "multipart/form-data" } })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoUpdateCategory(id, fields);
        });

export const deleteCategory = (id) =>
    api
        .delete(`/categories/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeleteCategory(id);
        });
