import { isAxiosError } from "axios";
import api from "./api";
import { clearSession, clearTabSession, sessionExpiresAt } from "./authService";

export function installSessionExpiry() {
    let timer: number | undefined;

    function checkSession() {
        window.clearTimeout(timer);
        const token = localStorage.getItem("accessToken");
        if (!token) return;
        const remaining = sessionExpiresAt(token) - Date.now();
        if (remaining <= 0) {
            clearSession();
            return;
        }
        // Re-read storage when the timer fires in case another tab replaced the session.
        timer = window.setTimeout(checkSession, Math.min(remaining, 2_147_483_647));
    }

    function onStorage(event: StorageEvent) {
        if (event.key !== "accessToken" && event.key !== null) return;
        if (event.storageArea === localStorage && !localStorage.getItem("accessToken")) {
            clearTabSession();
        }
        checkSession();
    }

    const interceptor = api.interceptors.response.use(undefined, (error: unknown) => {
        if (isAxiosError(error) && error.response?.status === 401) {
            const token = localStorage.getItem("accessToken");
            const request = error.config;
            // Auth also returns INVALID_TOKEN when the current password is incorrect.
            const badPassword = request?.url === "/api/v1/auth/password/change"
                && error.response.data?.error === "INVALID_TOKEN";
            if (token && request?.headers.Authorization === `Bearer ${token}` && !badPassword) {
                clearSession();
            }
        }
        throw error;
    });

    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", checkSession);
    window.addEventListener("focus", checkSession);
    document.addEventListener("visibilitychange", checkSession);
    checkSession();

    return () => {
        window.clearTimeout(timer);
        window.removeEventListener("storage", onStorage);
        window.removeEventListener("pageshow", checkSession);
        window.removeEventListener("focus", checkSession);
        document.removeEventListener("visibilitychange", checkSession);
        api.interceptors.response.eject(interceptor);
    };
}
