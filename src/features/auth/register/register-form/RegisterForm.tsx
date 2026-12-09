import styles from "./RegisterForm.module.css";
import { useRef, useState } from "react";
import { isAxiosError } from "axios";
import SocialLogin from "../../social-login/SocialLogin.tsx";
import PhoneAuthForm from "../../phone-auth/PhoneAuthForm.tsx";
import Button from "../../../../components/common/button/Button.tsx";
import Input from "../../../../components/common/input/Input.tsx";
import { checkEmailExists } from "../../../../services/authService.ts";
import type { CheckEmailResult } from "../../../../services/authService.ts";
import type { AuthResponse } from "../../../../types/authTypes.ts";

interface RegisterFormProps {
    onLogin: () => void;
    onContinue: (email: string, password: string) => void;
    onPhoneVerified?: (account: AuthResponse, password: string) => void | Promise<void>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DEFAULT_DUPLICATE_MESSAGE = "Email này đã được sử dụng";

const RegisterForm = ({
    onLogin,
    onContinue,
    onPhoneVerified,
}: RegisterFormProps) => {
    const [authMethod, setAuthMethod] = useState<"email" | "phone">("email");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isChecking, setIsChecking] = useState(false);

    const [errors, setErrors] = useState({
        email: "",
        password: "",
        confirmPassword: "",
    });

    const latestEmailRef = useRef("");
    const checkedEmailRef = useRef<{ email: string; result: CheckEmailResult } | null>(null);
    const inFlightCheckRef = useRef<{ email: string; promise: Promise<CheckEmailResult> } | null>(null);

    const lookupEmail = (trimmedEmail: string): Promise<CheckEmailResult> => {
        const key = trimmedEmail.toLowerCase();
        if (checkedEmailRef.current?.email === key) {
            return Promise.resolve(checkedEmailRef.current.result);
        }
        if (inFlightCheckRef.current?.email === key) {
            return inFlightCheckRef.current.promise;
        }
        const promise = checkEmailExists(trimmedEmail)
            .then((result) => {
                checkedEmailRef.current = { email: key, result };
                return result;
            })
            .finally(() => {
                if (inFlightCheckRef.current?.email === key) {
                    inFlightCheckRef.current = null;
                }
            });
        inFlightCheckRef.current = { email: key, promise };
        return promise;
    };

    const handleEmailBlur = async () => {
        const trimmedEmail = email.trim();
        if (!trimmedEmail) return;

        if (!EMAIL_REGEX.test(trimmedEmail)) {
            setErrors((prev) => ({ ...prev, email: "Email không đúng định dạng" }));
            return;
        }

        const key = trimmedEmail.toLowerCase();
        try {
            const result = await lookupEmail(trimmedEmail);
            if (latestEmailRef.current.trim().toLowerCase() !== key) return;

            if (result.exists) {
                setErrors((prev) => ({
                    ...prev,
                    email: result.message?.trim() || DEFAULT_DUPLICATE_MESSAGE,
                }));
            }
        } catch (error) {
            if (latestEmailRef.current.trim().toLowerCase() !== key) return;
            if (isAxiosError<{ message?: string }>(error)) {
                const status = error.response?.status;
                if (status === 400 && typeof error.response?.data?.message === "string") {
                    setErrors((prev) => ({
                        ...prev,
                        email: error.response?.data?.message ?? "Email không hợp lệ.",
                    }));
                }
            }
        }
    };

    const handleContinue = async () => {
        if (isChecking) return;

        const trimmedEmail = email.trim();
        const newErrors = {
            email: "",
            password: "",
            confirmPassword: "",
        };

        if (!trimmedEmail) {
            newErrors.email = "Vui lòng nhập email";
        } else if (!EMAIL_REGEX.test(trimmedEmail)) {
            newErrors.email = "Email không đúng định dạng";
        }

        if (!password.trim()) {
            newErrors.password = "Vui lòng nhập mật khẩu";
        } else if (password.length < 8) {
            newErrors.password = "Mật khẩu phải có ít nhất 8 ký tự";
        }

        if (!confirmPassword.trim()) {
            newErrors.confirmPassword = "Vui lòng xác nhận mật khẩu";
        } else if (password !== confirmPassword) {
            newErrors.confirmPassword = "Mật khẩu xác nhận không khớp";
        }

        setErrors(newErrors);

        if (newErrors.email || newErrors.password || newErrors.confirmPassword) {
            return;
        }

        try {
            setIsChecking(true);
            const result = await lookupEmail(trimmedEmail);
            if (result.exists) {
                setErrors((prev) => ({
                    ...prev,
                    email: result.message?.trim() || DEFAULT_DUPLICATE_MESSAGE,
                }));
                return;
            }
            onContinue(trimmedEmail, password);
        } catch (error) {
            if (isAxiosError<{ message?: string }>(error)) {
                const status = error.response?.status;
                if (status === 404 || status === 405) {
                    // Fallback if backend instance hasn't rolled out /check-email yet.
                    onContinue(trimmedEmail, password);
                    return;
                }
                if (status === 400 && typeof error.response?.data?.message === "string") {
                    setErrors((prev) => ({
                        ...prev,
                        email: error.response?.data?.message ?? "Email không hợp lệ.",
                    }));
                    return;
                }
            }
            setErrors((prev) => ({
                ...prev,
                email: "Không thể kiểm tra email lúc này. Vui lòng thử lại!",
            }));
        } finally {
            setIsChecking(false);
        }
    };

    return (
        <div className={styles.registerForm}>
            <div className={styles.heading}>
                <h2>ĐĂNG KÝ TÀI KHOẢN</h2>
                <p>
                    Đăng ký tài khoản ngay hôm nay để bắt đầu trải nghiệm các tính năng của
                    nền tảng
                </p>
            </div>

            <div className={styles.methodTabs} role="tablist" aria-label="Phương thức đăng ký">
                <button
                    type="button"
                    role="tab"
                    aria-selected={authMethod === "email"}
                    className={`${styles.methodTab} ${authMethod === "email" ? styles.methodTabActive : ""}`}
                    onClick={() => setAuthMethod("email")}
                >
                    Email
                </button>
                <button
                    type="button"
                    role="tab"
                    aria-selected={authMethod === "phone"}
                    className={`${styles.methodTab} ${authMethod === "phone" ? styles.methodTabActive : ""}`}
                    onClick={() => setAuthMethod("phone")}
                >
                    Số điện thoại (OTP)
                </button>
            </div>

            {authMethod === "phone" ? (
                <PhoneAuthForm
                    onSuccess={(account, verifiedPassword) =>
                        onPhoneVerified?.(account, verifiedPassword)
                    }
                />
            ) : (
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    void handleContinue();
                }}
            >
                <div className={styles.formGroup}>
                    <Input
                        type="email"
                        autoComplete="email"
                        label="Email"
                        placeholder="Nhập email của bạn"
                        value={email}
                        onChange={(e) => {
                            const nextEmail = e.target.value;
                            latestEmailRef.current = nextEmail;
                            if (checkedEmailRef.current?.email !== nextEmail.trim().toLowerCase()) {
                                checkedEmailRef.current = null;
                            }
                            setEmail(nextEmail);
                            setErrors((prev) => ({ ...prev, email: "" }));
                        }}
                        onBlur={() => {
                            void handleEmailBlur();
                        }}
                        error={errors.email}
                    />
                </div>

                <div className={styles.formGroup}>
                    <Input
                        type="password"
                        autoComplete="new-password"
                        label="Mật khẩu"
                        placeholder="Nhập mật khẩu"
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value);
                            setErrors((prev) => ({ ...prev, password: "" }));
                        }}
                        error={errors.password}
                    />
                </div>

                <div className={styles.formGroup}>
                    <Input
                        type="password"
                        autoComplete="new-password"
                        label="Xác nhận mật khẩu"
                        placeholder="Nhập lại mật khẩu"
                        value={confirmPassword}
                        onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            setErrors((prev) => ({
                                ...prev,
                                confirmPassword: "",
                            }));
                        }}
                        error={errors.confirmPassword}
                    />
                </div>

                <Button
                    type="submit"
                    variant="primary"
                    loading={isChecking}
                    disabled={isChecking}
                    className={styles.submitButton}
                >
                    {isChecking ? "Đang kiểm tra..." : "Tiếp tục"}
                </Button>
            </form>
            )}

            <div className={styles.loginLink}>
                Đã có tài khoản?
                <button
                    type="button"
                    className={styles.loginLinkBtn}
                    onClick={onLogin}
                >
                    Đăng nhập
                </button>
            </div>

            <SocialLogin mode="register" />
        </div>
    );
};

export default RegisterForm;
