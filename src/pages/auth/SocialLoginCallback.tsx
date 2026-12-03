import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { Link, useNavigate } from "react-router-dom";
import { Spinner } from "../../components/common";
import AuthLayout from "../../layouts/templates/auth-layout/AuthLayout";
import { getDashboardPath, ROUTES } from "../../routers/routePaths";
import { ROLE } from "../../constants/role";
import { saveSession } from "../../services/authService";
import {
    createCandidateProfile,
    getCandidateProfile,
    updateCandidateProfile,
} from "../../services/candidateProfileService";
import { getCompanyProfile } from "../../services/companyProfileService";
import type { AuthResponse } from "../../types/authTypes";
import {
    finishSocialLogin,
    OAuthCallbackError,
    OAuthCancelledError,
    socialLoginConfigured,
} from "../../features/auth/social-login/socialOAuth";
import styles from "../../features/auth/social-login/SocialLogin.module.css";

async function syncCandidateOAuthProfile(
    account: AuthResponse,
    mode: "login" | "register"
): Promise<string> {
    const providerAvatar = account.avatarUrl?.trim();
    try {
        const existing = await getCandidateProfile();
        if (providerAvatar && existing.avatarUrl?.trim() !== providerAvatar) {
            try {
                await updateCandidateProfile({
                    name: existing.name,
                    bio: existing.bio ?? "",
                    phoneNumber: existing.phoneNumber?.trim() || undefined,
                    cvUrl: existing.cvUrl ?? "",
                    jobStatus: existing.jobStatus,
                    avatarUrl: providerAvatar,
                });
            } catch {
                // Non-blocking: Header & summary still use the session avatar.
            }
        }
        return ROUTES.CANDIDATE.DASHBOARD;
    } catch (cause: unknown) {
        const status = isAxiosError(cause) ? cause.response?.status : undefined;
        if (status === 404) {
            if (providerAvatar || account.fullName?.trim()) {
                try {
                    await createCandidateProfile({
                        name:
                            account.fullName?.trim() ||
                            account.email?.split("@")[0]?.trim() ||
                            "Ứng viên SIRS",
                        avatarUrl: providerAvatar || undefined,
                    });
                } catch {
                    // Non-blocking fallback if profile service rejects minimal payload.
                }
            }
            return mode === "register"
                ? ROUTES.CANDIDATE.PROFILE
                : ROUTES.CANDIDATE.DASHBOARD;
        }
        return ROUTES.CANDIDATE.DASHBOARD;
    }
}

async function resolvePostOAuthDestination(
    account: AuthResponse,
    mode: "login" | "register"
) {
    const dashboard = getDashboardPath(account.role);
    if (!dashboard) return null;

    const normalized = account.role.toUpperCase();
    if (normalized === ROLE.CANDIDATE) {
        return syncCandidateOAuthProfile(account, mode);
    }

    if (mode !== "register") return dashboard;

    try {
        if (normalized === ROLE.RECRUITER) {
            await getCompanyProfile();
        }
        return dashboard;
    } catch (cause: unknown) {
        const status = isAxiosError(cause) ? cause.response?.status : undefined;
        if (status === 404 && normalized === ROLE.RECRUITER) {
            return ROUTES.RECRUITER.PROFILE;
        }
        return dashboard;
    }
}

function SocialLoginCallback() {
    const navigate = useNavigate();
    const exchange = useRef<ReturnType<typeof finishSocialLogin> | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!exchange.current) {
            const callbackUrl = window.location.href;
            window.history.replaceState(window.history.state, "", window.location.pathname);
            exchange.current = finishSocialLogin(callbackUrl);
        }
        let active = true;
        void exchange.current
            .then(async ({ account, mode }) => {
                if (!active) return;
                const dashboard = getDashboardPath(account.role);
                if (!dashboard || !account.email?.trim()) {
                    setError("Tài khoản này chưa có thông tin hoặc vai trò ứng viên, nhà tuyển dụng trên SIRS.");
                    return;
                }
                saveSession(account, account.email);
                const destination = await resolvePostOAuthDestination(account, mode);
                if (!active) return;
                navigate(destination ?? dashboard, { replace: true });
            })
            .catch((cause: unknown) => {
                if (!active) return;
                if (!socialLoginConfigured) {
                    setError("Môi trường này chưa cấu hình đăng nhập Google/Facebook.");
                } else if (cause instanceof OAuthCancelledError || cause instanceof OAuthCallbackError) {
                    setError(cause.message);
                } else if (isAxiosError<{ message?: string }>(cause)) {
                    if (typeof cause.response?.data?.message === "string") {
                        setError(cause.response.data.message);
                    } else if (!cause.response) {
                        setError("Không thể kết nối đến máy chủ xác thực SIRS. Vui lòng thử lại sau.");
                    } else {
                        setError("Không thể hoàn tất đăng nhập. Hãy quay lại và thử kết nối lại.");
                    }
                } else {
                    setError("Không thể hoàn tất đăng nhập. Hãy quay lại và thử kết nối lại.");
                }
            });
        return () => { active = false; };
    }, [navigate]);

    return (
        <AuthLayout>
            <section className={styles.callback}>
                <h1>Đăng nhập bằng Google hoặc Facebook</h1>
                {error ? (
                    <>
                        <p className={styles.error} role="alert">{error}</p>
                        <Link to={ROUTES.LOGIN} replace>Quay lại đăng nhập</Link>
                    </>
                ) : (
                    <Spinner label="Đang xác nhận đăng nhập…" />
                )}
            </section>
        </AuthLayout>
    );
}

export default SocialLoginCallback;
