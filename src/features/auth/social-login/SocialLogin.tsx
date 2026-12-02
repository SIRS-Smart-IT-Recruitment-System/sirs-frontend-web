import { useEffect, useState } from "react";
import { Button } from "../../../components/common";

import googleIcon from "../../../assets/gg.png";
import facebookIcon from "../../../assets/facebook.png";
import { socialLoginConfigured, startSocialLogin } from "./socialOAuth";
import type { SocialProvider } from "./socialOAuth";
import styles from "./SocialLogin.module.css";

const SocialLogin = () => {
    const [pending, setPending] = useState<SocialProvider | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        function handlePageShow(event: PageTransitionEvent) {
            if (event.persisted) setPending(null);
        }
        window.addEventListener("pageshow", handlePageShow);
        return () => window.removeEventListener("pageshow", handlePageShow);
    }, []);

    async function handleLogin(provider: SocialProvider) {
        if (pending) return;
        if (!socialLoginConfigured) {
            setError("Môi trường này chưa cấu hình đăng nhập Google/Facebook.");
            return;
        }
        setError("");
        setPending(provider);
        try {
            await startSocialLogin(provider);
        } catch {
            setError("Không mở được trang xác thực. Hãy thử lại.");
            setPending(null);
        }
    }

    return (
        <div className={styles.socialLogin}>

            <div className={styles.divider}>
                <span>Đăng nhập bằng tài khoản khác</span>
            </div>

            <div className={styles.socialButtons}>

                <Button
                    type="button"
                    variant="outline"
                    className={styles.socialBtn}
                    loading={pending === "google"}
                    disabled={pending !== null}
                    onClick={() => void handleLogin("google")}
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
                    onClick={() => void handleLogin("facebook")}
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
