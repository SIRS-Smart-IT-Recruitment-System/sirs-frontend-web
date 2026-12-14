import api from "./api";
import type {
    AuthResponse,
    RegisterRequest,
    LoginRequest,
} from "../types/authTypes";
import { clearCandidateProfileCache } from "./candidateProfileService";
import { clearCompanyAccessCache } from "./companyProfileService";
import { OAUTH_STATE_KEY } from "../features/candidate/git-verification/github-oauth/githubOAuth";

export interface CheckEmailResult {
    exists: boolean;
    message?: string;
}

export const checkEmailExists = async (email: string): Promise<CheckEmailResult> => {
    const response = await api.get<CheckEmailResult>("/api/v1/auth/check-email", {
        params: { email: email.trim() },
        timeout: 25000,
    });

    return response.data;
};

// Đăng ký tài khoản
export const register = async (data: RegisterRequest) => {
    const response = await api.post<AuthResponse & { companyRegistrationTicket?: string | null }>(
        "/api/v1/auth/register",
        data
    );

    return response.data;
};

export interface SendPhoneOtpResult {
    phoneNumber: string;
    message: string;
}

export const sendPhoneOtp = async (
    phoneNumber: string,
    options?: { checkNotRegistered?: boolean }
): Promise<SendPhoneOtpResult> => {
    const body =
        options?.checkNotRegistered !== undefined
            ? {
                  phoneNumber: phoneNumber.trim(),
                  checkNotRegistered: options.checkNotRegistered,
              }
            : { phoneNumber: phoneNumber.trim() };

    const response = await api.post<SendPhoneOtpResult>(
        "/api/v1/auth/phone/send-otp",
        body,
        { timeout: 25000 }
    );
    return response.data;
};

export const verifyPhoneOtp = async (payload: {
    phoneNumber: string;
    otp: string;
    role?: OAuthRole;
    createAccount?: boolean;
}): Promise<AuthResponse> => {
    const body: {
        phoneNumber: string;
        otp: string;
        role?: OAuthRole;
        createAccount?: boolean;
    } = {
        phoneNumber: payload.phoneNumber.trim(),
        otp: payload.otp.trim(),
    };
    if (payload.role !== undefined) {
        body.role = payload.role;
    }
    if (payload.createAccount !== undefined) {
        body.createAccount = payload.createAccount;
    }

    const response = await api.post<AuthResponse>("/api/v1/auth/phone/verify-otp", body, {
        timeout: 25000,
    });
    return response.data;
};

export const completePhoneRegistration = async (payload: {
    accessToken: string;
    role: OAuthRole;
    password: string;
}): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>(
        "/api/v1/auth/phone/complete-registration",
        payload,
        { timeout: 25000 }
    );
    return response.data;
};

export const loginWithPhone = async (payload: {
    phoneNumber: string;
    password: string;
}): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>(
        "/api/v1/auth/phone/login",
        {
            phoneNumber: payload.phoneNumber.trim(),
            password: payload.password,
        },
        { timeout: 25000 }
    );
    return response.data;
};

// Đăng nhập
export const login = async (data: LoginRequest) => {
    const response = await api.post<AuthResponse>(
        "/api/v1/auth/login",
        data
    );

    return response.data;
};

export type OAuthRole = "CANDIDATE" | "RECRUITER";

function asHttpUrl(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;
    const trimmed = value.trim();
    return /^https?:\/\//i.test(trimmed) ? trimmed : undefined;
}

function asNonBlankString(value: unknown): string | undefined {
    if (typeof value !== "string") return undefined;
    const trimmed = value.trim();
    return trimmed || undefined;
}

function extractAvatarFromRecord(record: Record<string, unknown> | undefined): string | undefined {
    if (!record) return undefined;
    const direct = asHttpUrl(record.avatar_url) ?? asHttpUrl(record.picture);
    if (direct) return direct;
    const picture = record.picture;
    if (picture && typeof picture === "object") {
        const pictureMap = picture as Record<string, unknown>;
        const data = pictureMap.data;
        if (data && typeof data === "object") {
            return asHttpUrl((data as Record<string, unknown>).url);
        }
        return asHttpUrl(pictureMap.url);
    }
    return undefined;
}

function readTokenPayload(accessToken: string): {
    exp?: number;
    user_metadata?: Record<string, unknown>;
} {
    try {
        const parts = accessToken.split(".");
        if (parts.length !== 3) return {};
        const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
        const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
        const binary = atob(padded);
        const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
        return JSON.parse(new TextDecoder().decode(bytes)) ?? {};
    } catch {
        return {};
    }
}

export function sessionExpiresAt(accessToken: string): number {
    const { exp } = readTokenPayload(accessToken);
    return typeof exp === "number" && Number.isFinite(exp) ? exp * 1000 : 0;
}

export async function completeOAuthLogin(
    accessToken: string,
    role?: OAuthRole
): Promise<AuthResponse> {
    const payload = role ? { accessToken, role } : { accessToken };
    const { data } = await api.post<Omit<AuthResponse, "accessToken">>(
        "/api/v1/auth/oauth/callback",
        payload,
        { timeout: 25000 }
    );
    const meta = readTokenPayload(accessToken).user_metadata;
    return {
        ...data,
        accessToken,
        avatarUrl: asHttpUrl(data.avatarUrl) ?? extractAvatarFromRecord(meta),
        fullName: asNonBlankString(data.fullName) ?? asNonBlankString(meta?.full_name) ?? asNonBlankString(meta?.name),
    };
}

export function saveSession(account: AuthResponse, identifier: string) {
    if (!account.accessToken || !account.role) {
        throw new Error("Phản hồi xác thực thiếu thông tin phiên.");
    }
    if (sessionExpiresAt(account.accessToken) <= Date.now()) {
        throw new Error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
    }

    clearCandidateProfileCache();
    clearCompanyAccessCache();
    sessionStorage.removeItem(OAUTH_STATE_KEY);
    localStorage.setItem("accessToken", account.accessToken);
    localStorage.setItem("role", account.role);
    const resolvedEmail =
        asNonBlankString(account.email) ??
        (identifier.includes("@") ? asNonBlankString(identifier) : undefined);
    if (resolvedEmail) {
        localStorage.setItem("accountEmail", resolvedEmail);
    } else {
        localStorage.removeItem("accountEmail");
    }
    const resolvedPhone = asNonBlankString(account.phoneNumber);
    if (resolvedPhone) {
        localStorage.setItem("accountPhone", resolvedPhone);
    } else {
        localStorage.removeItem("accountPhone");
    }
    const avatarUrl = asHttpUrl(account.avatarUrl);
    if (avatarUrl) {
        localStorage.setItem("accountAvatarUrl", avatarUrl);
    } else {
        localStorage.removeItem("accountAvatarUrl");
    }
    const fullName = asNonBlankString(account.fullName);
    if (fullName) {
        localStorage.setItem("accountName", fullName);
    } else {
        localStorage.removeItem("accountName");
    }
    window.dispatchEvent(new StorageEvent("storage", { key: "accessToken" }));
}

export function updateSessionRole(role: string) {
    const previous = localStorage.getItem("role");
    if (previous === role || !localStorage.getItem("accessToken")) return;
    localStorage.setItem("role", role);
    window.dispatchEvent(new StorageEvent("storage", { key: "role", oldValue: previous, newValue: role }));
}

export function getSessionAvatarUrl() {
    return asHttpUrl(localStorage.getItem("accountAvatarUrl"));
}

export function getSessionAccountName() {
    return asNonBlankString(localStorage.getItem("accountName"));
}

export function getSessionPhoneNumber() {
    return asNonBlankString(localStorage.getItem("accountPhone"));
}

export function getLoginName() {
    const email = localStorage.getItem("accountEmail");
    const emailName = email?.split("@", 1)[0]?.trim();
    if (emailName) return emailName;
    return getSessionPhoneNumber();
}

export function clearTabSession() {
    clearCandidateProfileCache();
    clearCompanyAccessCache();
    sessionStorage.removeItem(OAUTH_STATE_KEY);
    sessionStorage.removeItem("sirs.recruiter.live.candidates.v2");
    for (const key of Object.keys(sessionStorage)) {
        if (key.startsWith("sirs.ats.preview.v1.")) sessionStorage.removeItem(key);
    }
}

export const clearSession = (): void => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    localStorage.removeItem("accountEmail");
    localStorage.removeItem("accountPhone");
    localStorage.removeItem("accountAvatarUrl");
    localStorage.removeItem("accountName");
    clearTabSession();
    window.dispatchEvent(new StorageEvent("storage", { key: "accessToken" }));
};

// Hàm gọi API Đăng xuất
export const logout = async (): Promise<void> => {
    const token = localStorage.getItem("accessToken");
    try {
        await api.post("/api/v1/auth/logout");
    } catch {
        // Clear the local session even when the server cannot be reached.
    } finally {
        if (localStorage.getItem("accessToken") === token) clearSession();
    }
};

