import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { Link, useNavigate } from "react-router-dom";
import { Spinner } from "../../components/common";
import AuthLayout from "../../layouts/templates/auth-layout/AuthLayout";
import { getDashboardPath, ROUTES } from "../../routers/routePaths";
import { ROLE } from "../../constants/role";
import { saveSession } from "../../services/authService";
import { getCandidateProfile } from "../../services/candidateProfileService";
import { getCompanyProfile } from "../../services/companyProfileService";
import {
    finishSocialLogin,
    OAuthCallbackError,
    OAuthCancelledError,
    socialLoginConfigured,
} from "../../features/auth/social-login/socialOAuth";
import styles from "../../features/auth/social-login/SocialLogin.module.css";

async function resolvePostOAuthDestination(role: string, mode: "login" | "register") {
    const dashboard = getDashboardPath(role);
    if (!dashboard) return null;
    if (mode !== "register") return dashboard;

    const normalized = role.toUpperCase();
    try {
        if (normalized === ROLE.CANDIDATE) {
            await getCandidateProfile();
        } else if (normalized === ROLE.RECRUITER) {
            await getCompanyProfile();
        }
        return dashboard;
    } catch (cause: unknown) {
        const status = isAxiosError(cause) ? cause.response?.status : undefined;
        if (status === 404) {
            if (normalized === ROLE.CANDIDATE) return ROUTES.CANDIDATE.PROFILE;
            if (normalized === ROLE.RECRUITER) return ROUTES.RECRUITER.PROFILE;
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
                const destination = await resolvePostOAuthDestination(account.role, mode);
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
