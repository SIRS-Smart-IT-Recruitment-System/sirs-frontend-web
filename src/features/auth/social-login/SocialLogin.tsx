import { useEffect, useState } from "react";
import { Button } from "../../../components/common";

import googleIcon from "../../../assets/gg.png";
import facebookIcon from "../../../assets/facebook.png";
import { socialLoginConfigured, startSocialLogin } from "./socialOAuth";
import type { SocialAuthMode, SocialProvider, SocialRole } from "./socialOAuth";
import styles from "./SocialLogin.module.css";

interface SocialLoginProps {
    mode?: SocialAuthMode;
}

const ROLE_OPTIONS: Array<{ value: SocialRole; label: string }> = [
    { value: "CANDIDATE", label: "Ứng viên" },
    { value: "RECRUITER", label: "Nhà tuyển dụng" },
];

const SocialLogin = ({ mode = "login" }: SocialLoginProps) => {
    const [pending, setPending] = useState<SocialProvider | null>(null);
    const [selectedRole, setSelectedRole] = useState<SocialRole>("CANDIDATE");
    const [error, setError] = useState("");

    useEffect(() => {
        function handlePageShow(event: PageTransitionEvent) {
            if (event.persisted) setPending(null);
        }
        window.addEventListener("pageshow", handlePageShow);
        return () => window.removeEventListener("pageshow", handlePageShow);
    }, []);

    function handleLogin(provider: SocialProvider) {
        if (pending) return;
        if (!socialLoginConfigured) {
            setError("Môi trường này chưa cấu hình đăng nhập Google/Facebook.");
            return;
        }
        setError("");
        setPending(provider);
        try {
            startSocialLogin(provider, {
                mode,
                role: mode === "register" ? selectedRole : undefined,
            });
        } catch {
            setError("Không mở được trang xác thực. Hãy thử lại.");
            setPending(null);
        }
    }

    return (
        <div className={styles.socialLogin}>
            <div className={styles.divider}>
                <span>
                    {mode === "register"
                        ? "Hoặc đăng ký nhanh bằng"
                        : "Đăng nhập bằng tài khoản khác"}
                </span>
            </div>

            {mode === "register" && (
                <div className={styles.rolePicker} role="group" aria-label="Chọn vai trò đăng ký nhanh">
                    <span className={styles.roleLabel}>Vai trò:</span>
                    <div className={styles.roleTabs}>
                        {ROLE_OPTIONS.map((option) => (
                            <button
                                key={option.value}
                                type="button"
                                className={`${styles.roleTab} ${
                                    selectedRole === option.value ? styles.roleTabActive : ""
                                }`}
                                aria-pressed={selectedRole === option.value}
                                onClick={() => setSelectedRole(option.value)}
                                disabled={pending !== null}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className={styles.socialButtons}>
                <Button
                    type="button"
                    variant="outline"
                    className={styles.socialBtn}
                    loading={pending === "google"}
                    disabled={pending !== null}
                    onClick={() => handleLogin("google")}
                >
                    <img src={googleIcon} alt="" />
                    <span>Google</span>
                </Button>

                <Button
                    type="button"
                    variant="outline"
                    className={styles.socialBtn}
                    loading={pending === "facebook"}
                    disabled={pending !== null}
                    onClick={() => handleLogin("facebook")}
                >
                    <img src={facebookIcon} alt="" />
                    <span>Facebook</span>
                </Button>
            </div>
            {error && <p className={styles.error} role="alert">{error}</p>}
        </div>
    );
};

export default SocialLogin;
