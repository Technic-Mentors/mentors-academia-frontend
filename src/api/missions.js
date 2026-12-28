import { api } from "./client.js";

// Admin mission management - not offline/demo-fallback, same reasoning as
// every other admin-moderation endpoint in this app that configures real
// platform behavior rather than displaying data.
export const listBuiltInMissions = () => api.get("/admin/missions/built-in").then((r) => r.data.data);

export const listMissions = () => api.get("/admin/missions").then((r) => r.data.data);

export const createMission = (payload) => api.post("/admin/missions", payload).then((r) => r.data.data);

export const updateMission = (id, payload) => api.patch(`/admin/missions/${id}`, payload).then((r) => r.data.data);

export const deleteMission = (id) => api.delete(`/admin/missions/${id}`).then((r) => r.data);
