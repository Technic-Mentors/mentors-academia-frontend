import { createContext, useContext, useEffect, useState, useCallback } from "react";
import * as authApi from "../api/auth.js";
import { setAccessToken, setUnauthorizedHandler } from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const clearSession = useCallback(() => {
        setAccessToken(null);
        setUser(null);
    }, []);

    useEffect(() => {
        setUnauthorizedHandler(clearSession);
        // Try to silently re-establish a session from the httpOnly refresh cookie.
        authApi
            .refresh()
            .then(({ user, accessToken }) => {
                setAccessToken(accessToken);
                setUser(user);
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, [clearSession]);

    const signin = useCallback(async (payload) => {
        const { user, accessToken } = await authApi.signin(payload);
        setAccessToken(accessToken);
        setUser(user);
        return user;
    }, []);

    // Deliberately does not sign the user in - signing up only creates the
    // account and sends a verification email; signin() itself blocks until
    // that email's link has been clicked (see auth.service.js signin).
    const signup = useCallback(async (payload) => {
        const { user } = await authApi.signup(payload);
        return user;
    }, []);

    const logout = useCallback(async () => {
        await authApi.logout().catch(() => {});
        clearSession();
    }, [clearSession]);

    return (
        <AuthContext.Provider value={{ user, setUser, loading, signin, signup, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}
