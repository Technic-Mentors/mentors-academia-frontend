import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL;

// Access token lives in memory only (not localStorage) to limit XSS exposure;
// the refresh token is an httpOnly cookie the browser sends automatically.
let accessToken = null;
let onUnauthorized = null;

export function setAccessToken(token) {
    accessToken = token;
}

export function getAccessToken() {
    return accessToken;
}

// Called by AuthContext once, so the client can clear auth state on a hard 401.
export function setUnauthorizedHandler(handler) {
    onUnauthorized = handler;
}

export const api = axios.create({
    baseURL: API_URL,
    withCredentials: true
});

api.interceptors.request.use((config) => {
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
});

let refreshPromise = null;

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const { config, response } = error;
        const isAuthRoute = config?.url?.includes("/auth/");

        if (response?.status === 401 && !config._retried && !isAuthRoute) {
            config._retried = true;
            try {
                refreshPromise = refreshPromise || api.post("/auth/refresh");
                const { data } = await refreshPromise;
                refreshPromise = null;
                setAccessToken(data.data.accessToken);
                config.headers.Authorization = `Bearer ${data.data.accessToken}`;
                return api(config);
            } catch (refreshError) {
                refreshPromise = null;
                setAccessToken(null);
                if (onUnauthorized) onUnauthorized();
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export function apiErrorMessage(error) {
    return error?.response?.data?.message || "Something went wrong. Please try again.";
}
