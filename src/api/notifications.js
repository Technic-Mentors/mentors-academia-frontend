import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const listNotifications = (params) =>
    api
        .get("/notifications", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListNotifications(params);
        });

export const markNotificationRead = (id) =>
    api
        .patch(`/notifications/${id}/read`)
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoMarkNotificationRead(id);
        });
