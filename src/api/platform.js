import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const getPlatformStats = () =>
    api
        .get("/platform/stats")
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetPlatformStats();
        });

export const getAnalyticsTrends = (params) =>
    api
        .get("/platform/analytics", { params })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetAnalyticsTrends(params);
        });

export const getRecentActivity = (limit = 10) =>
    api
        .get("/platform/activity", { params: { limit } })
        .then((r) => r.data.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetRecentActivity(limit);
        });
