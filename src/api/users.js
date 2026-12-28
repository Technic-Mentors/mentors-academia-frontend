import { api } from "./client.js";
import { toFormData } from "./formData.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const getMe = () =>
    api
        .get("/users/me")
        .then((r) => r.data.data.user)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetMe();
        });

export const updateMe = ({ name, phone, avatar }) =>
    api
        .patch("/users/me", toFormData({ name, phone }, { avatar }), {
            headers: { "Content-Type": "multipart/form-data" }
        })
        .then((r) => r.data.data.user)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoUpdateMe({ name, phone });
        });

export const listUsers = (params) =>
    api
        .get("/users", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListUsers();
        });

// Both super-admin-only on the backend - see users.routes.js.
export const changeUserRole = (id, role) =>
    api
        .patch(`/users/${id}/role`, { role })
        .then((r) => r.data.data.user)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoChangeUserRole(id, role);
        });

export const deleteUserAccount = (id) =>
    api
        .delete(`/users/${id}`)
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoDeleteUserAccount(id);
        });
