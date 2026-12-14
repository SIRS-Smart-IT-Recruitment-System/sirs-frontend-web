import axios, { isAxiosError } from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL?.trim()
        || (import.meta.env.PROD ? "https://sirs-api-gateway-production.up.railway.app" : undefined),
});

api.interceptors.response.use((response) => {
    const contentType = response.headers["content-type"];
    if (typeof contentType === "string" && /^text\/html\b/i.test(contentType)) {
        throw new Error("API trả về trang HTML. Hãy kiểm tra địa chỉ API Gateway.");
    }
    return response;
});

const publicAuthPaths = new Set([
    "/api/v1/auth/password/recover",
    "/api/v1/auth/password/reset",
    "/api/v1/auth/login",
    "/api/v1/auth/register",
    "/api/v1/auth/check-email",
    "/api/v1/auth/phone/send-otp",
    "/api/v1/auth/phone/verify-otp",
    "/api/v1/auth/phone/complete-registration",
    "/api/v1/auth/phone/login",
    "/api/v1/auth/oauth/callback",
    "/api/v1/company/profile/registration",
]);

// Tự động đính kèm Access Token
api.interceptors.request.use((config) => {
    const path = config.url?.split("?", 1)[0] ?? "";
    const isPublicJobRequest = config.method === "get" && (path === "/api/v1/jobs" || path.startsWith("/api/v1/jobs/"));
    if (publicAuthPaths.has(path) || isPublicJobRequest) {
        config.headers.delete("Authorization");
    } else {
        const token = localStorage.getItem("accessToken");
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }

    return config;
});

export function apiErrorMessage(error: unknown, fallback: string) {
    if (!isAxiosError<{ message?: unknown; detail?: unknown }>(error)) {
        return error instanceof Error ? error.message : fallback;
    }
    const status = error.response?.status;
    if (status === 401) {
        return localStorage.getItem("accessToken") ? fallback : "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";
    }
    if (!status || status >= 500) return fallback;

    const { message, detail } = error.response?.data ?? {};
    const internalDatabaseError = /could not execute statement|\bSQL\s*\[|\bSQLState\b|org\.(?:hibernate|postgresql)\./i;
    return [message, detail].find((value): value is string =>
        typeof value === "string" && Boolean(value.trim()) && !internalDatabaseError.test(value)
    )?.trim()
        ?? fallback;
}

export function isLegacyProfileError(error: unknown, message: string) {
    if (!isAxiosError<{ error?: string; message?: string }>(error)) return false;
    const response = error.response;
    return response?.status === 400
        && response.data?.error === "BUSINESS_ERROR"
        && response.data.message === message;
}

export default api;
