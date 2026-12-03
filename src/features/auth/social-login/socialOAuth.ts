import { ROUTES } from "../../../routers/routePaths";
import { completeOAuthLogin } from "../../../services/authService";
import type { OAuthRole } from "../../../services/authService";
import type { AuthResponse } from "../../../types/authTypes";

export type SocialProvider = "google" | "facebook";
export type SocialAuthMode = "login" | "register";
export type SocialRole = OAuthRole;

const DEFAULT_SUPABASE_URL = "https://ajesyidasoqwwnkuqwyw.supabase.co";
const PENDING_AUTH_KEY = "sirs.social.pending";

const supabaseUrl = (
    (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ||
    DEFAULT_SUPABASE_URL
).replace(/\/+$/, "");

export const socialLoginConfigured = Boolean(supabaseUrl);

export class OAuthCancelledError extends Error {
    constructor(message = "Bạn đã hủy hoặc từ chối cấp quyền đăng nhập.") {
        super(message);
        this.name = "OAuthCancelledError";
    }
}

export class OAuthCallbackError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "OAuthCallbackError";
    }
}

interface PendingSocialAuth {
    mode: SocialAuthMode;
    role?: SocialRole;
}

export interface FinishedSocialLogin {
    account: AuthResponse;
    mode: SocialAuthMode;
}

function savePendingSocialAuth(pending: PendingSocialAuth) {
    try {
        sessionStorage.setItem(PENDING_AUTH_KEY, JSON.stringify(pending));
    } catch {
        // Ignore storage restrictions; backend falls back to CANDIDATE on new accounts.
    }
}

function consumePendingSocialAuth(): PendingSocialAuth {
    try {
        const raw = sessionStorage.getItem(PENDING_AUTH_KEY);
        sessionStorage.removeItem(PENDING_AUTH_KEY);
        if (!raw) return { mode: "login" };
        const parsed = JSON.parse(raw) as Partial<PendingSocialAuth>;
        const mode: SocialAuthMode = parsed.mode === "register" ? "register" : "login";
        const role: SocialRole | undefined =
            parsed.role === "CANDIDATE" || parsed.role === "RECRUITER" ? parsed.role : undefined;
        return { mode, role };
    } catch {
        return { mode: "login" };
    }
}

function formatSupabaseOAuthError(error: string | null, description: string | null): string {
    const raw = (description || error || "").trim();
    if (!raw) return "Không thể hoàn tất xác thực với nhà cung cấp.";
    if (/unverified email|email/i.test(raw) && /scope|missing|required|provide/i.test(raw)) {
        return "Tài khoản Google/Facebook chưa chia sẻ địa chỉ email hợp lệ để đăng nhập SIRS.";
    }
    return raw;
}

export function hasOAuthCallbackParams(locationLike: { hash: string; search: string }): boolean {
    const hashParams = new URLSearchParams(locationLike.hash.replace(/^#/, ""));
    const searchParams = new URLSearchParams(locationLike.search.replace(/^\?/, ""));
    return Boolean(
        hashParams.get("access_token") ||
        hashParams.get("error") ||
        hashParams.get("error_description") ||
        searchParams.get("access_token") ||
        searchParams.get("error") ||
        searchParams.get("error_description") ||
        searchParams.get("code")
    );
}

export function startSocialLogin(
    provider: SocialProvider,
    options?: { mode?: SocialAuthMode; role?: SocialRole }
) {
    if (!supabaseUrl) {
        throw new Error("Môi trường này chưa cấu hình đăng nhập Google/Facebook.");
    }

    const mode: SocialAuthMode = options?.mode ?? "login";
    savePendingSocialAuth({
        mode,
        role: mode === "register" ? options?.role : undefined,
    });

    const redirectTo = `${window.location.origin}${ROUTES.AUTH_OAUTH_CALLBACK}`;
    const params = new URLSearchParams({
        provider,
        redirect_to: redirectTo,
    });

    window.location.assign(`${supabaseUrl}/auth/v1/authorize?${params.toString()}`);
}

export async function finishSocialLogin(callbackUrl: string): Promise<FinishedSocialLogin> {
    const pending = consumePendingSocialAuth();
    const parsed = new URL(callbackUrl);
    const hashParams = new URLSearchParams(parsed.hash.replace(/^#/, ""));
    const searchParams = parsed.searchParams;

    const oauthError = hashParams.get("error") ?? searchParams.get("error");
    const oauthDescription =
        hashParams.get("error_description") ?? searchParams.get("error_description");

    if (oauthError === "access_denied") {
        throw new OAuthCancelledError();
    }
    if (oauthError || oauthDescription) {
        throw new OAuthCallbackError(formatSupabaseOAuthError(oauthError, oauthDescription));
    }

    const accessToken = hashParams.get("access_token") ?? searchParams.get("access_token");
    if (!accessToken) {
        if (searchParams.has("code")) {
            throw new OAuthCallbackError(
                "Phản hồi OAuth trả về mã code thay vì access token. Hãy kiểm tra lại luồng OAuth."
            );
        }
        throw new OAuthCallbackError("Phản hồi xác thực thiếu access token.");
    }

    const account = await completeOAuthLogin(accessToken, pending.role);
    return { account, mode: pending.mode };
}
