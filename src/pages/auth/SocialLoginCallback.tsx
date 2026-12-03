import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import { ErrorResponse } from "oidc-client-ts";
import { Link, useNavigate } from "react-router-dom";
import { Spinner } from "../../components/common";
import AuthLayout from "../../layouts/templates/auth-layout/AuthLayout";
import { getDashboardPath, ROUTES } from "../../routers/routePaths";
import { saveSession } from "../../services/authService";
import { finishSocialLogin, socialLoginConfigured } from "../../features/auth/social-login/socialOAuth";
import styles from "../../features/auth/social-login/SocialLogin.module.css";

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
            .then((account) => {
                if (!active) return;
                const dashboard = getDashboardPath(account.role);
                if (!dashboard || !account.email?.trim()) {
                    setError("Tài khoản này chưa có thông tin hoặc vai trò ứng viên, nhà tuyển dụng trên SIRS.");
                    return;
                }
                saveSession(account, account.email);
                navigate(dashboard, { replace: true });
            })
            .catch((cause: unknown) => {
                if (!active) return;
                if (!socialLoginConfigured) {
                    setError("Môi trường này chưa cấu hình đăng nhập Google/Facebook.");
                } else if (cause instanceof ErrorResponse && cause.error === "access_denied") {
                    setError("Bạn đã hủy hoặc từ chối cấp quyền đăng nhập.");
                } else if (isAxiosError<{ message?: string }>(cause) &&
                    typeof cause.response?.data?.message === "string") {
                    setError(cause.response.data.message);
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
