import { isAxiosError } from "axios";
import api from "./api";
import { clearSession, clearTabSession, sessionExpiresAt } from "./authService";

const identityPath = "/api/v1/auth/me";
const profileReads = new Set(["/api/v1/company/profile/access", "/api/v1/candidates/profile", "/api/v1/company/profile"]);

export function installSessionExpiry() {
    let timer: number | undefined;
    let pending: { token: string; check: Promise<boolean> } | undefined;

    function verifySession(token: string) {
        if (pending?.token === token) return pending.check;
        const check = api.get(identityPath, { timeout: 6000 })
            .then(response => response.status === 200 && Boolean(response.data?.role))
            .catch(() => false)
            .finally(() => {
                if (pending?.check === check) pending = undefined;
            });
        pending = { token, check };
        return check;
    }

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

    const interceptor = api.interceptors.response.use(undefined, async (error: unknown) => {
        if (!isAxiosError(error) || error.response?.status !== 401) throw error;
        const token = localStorage.getItem("accessToken");
        const request = error.config;
        if (!token || !request || request.headers.Authorization !== `Bearer ${token}`) throw error;

        // Only Auth can confirm revocation. A downstream 401 may be local to that service.
        if (request.url === identityPath || sessionExpiresAt(token) <= Date.now()) {
            clearSession();
            throw error;
        }
        if ("retriedProfile" in request || request.url === "/api/v1/auth/logout"
            || (request.url === "/api/v1/auth/password/change" && error.response.data?.error === "INVALID_TOKEN")) {
            throw error;
        }

        const valid = await verifySession(token);
        if (valid && localStorage.getItem("accessToken") === token && !request.signal?.aborted
            && request.method === "get" && profileReads.has(request.url ?? "")) {
            const retry = { ...request, retriedProfile: true };
            return api.request(retry);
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
