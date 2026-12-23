import { api } from "./client.js";
import { isOffline } from "./offline.js";
import * as demoStore from "../data/demoStore.js";

export const getWishlistStatus = (courseId) =>
    api
        .get(`/courses/${courseId}/wishlist`)
        .then((r) => r.data.data.inWishlist)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoGetWishlistStatus(courseId);
        });

export const addToWishlist = (courseId) =>
    api
        .post(`/courses/${courseId}/wishlist`)
        .then((r) => r.data.data.inWishlist)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoAddToWishlist(courseId);
        });

export const removeFromWishlist = (courseId) =>
    api
        .delete(`/courses/${courseId}/wishlist`)
        .then((r) => r.data.data.inWishlist)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoRemoveFromWishlist(courseId);
        });

export const listMyWishlist = (params) =>
    api
        .get("/wishlist/me", { params })
        .then((r) => r.data)
        .catch((err) => {
            if (!isOffline(err)) throw err;
            return demoStore.demoListMyWishlist(params);
        });
