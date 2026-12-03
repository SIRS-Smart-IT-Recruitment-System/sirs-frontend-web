import styles from "./RegisterForm.module.css";
import { useState } from "react";
import { isAxiosError } from "axios";
import SocialLogin from "../../social-login/SocialLogin.tsx";
import Button from "../../../../components/common/button/Button.tsx";
import Input from "../../../../components/common/input/Input.tsx";
import { checkEmailExists } from "../../../../services/authService.ts";

interface RegisterFormProps {
    onLogin: () => void;
    onContinue: (email: string, password: string) => void;
}

const RegisterForm = ({ onLogin, onContinue }: RegisterFormProps) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isChecking, setIsChecking] = useState(false);

    const [errors, setErrors] = useState({
        email: "",
        password: "",
        confirmPassword: "",
    });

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
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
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
            const result = await checkEmailExists(trimmedEmail);
            if (result.exists) {
                setErrors((prev) => ({
                    ...prev,
                    email:
                        result.message?.trim() ||
                        "Email này đã được sử dụng trong hệ thống!",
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
                            setEmail(e.target.value);
                            setErrors((prev) => ({ ...prev, email: "" }));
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
