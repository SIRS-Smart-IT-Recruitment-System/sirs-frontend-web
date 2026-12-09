import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { ArrowRight, KeyRound, Lock, Phone } from "lucide-react";

import { Button, Input } from "../../../components/common";
import {
    sendPhoneOtp,
    verifyPhoneOtp,
} from "../../../services/authService";
import type { AuthResponse } from "../../../types/authTypes";
import styles from "./PhoneAuthForm.module.css";

interface PhoneAuthFormProps {
    onSuccess: (account: AuthResponse, password: string) => void | Promise<void>;
}

const PHONE_INPUT_REGEX = /^(0\d{9,10}|\+?84\d{9,10}|\+[1-9]\d{7,14})$/;
const OTP_REGEX = /^\d{4,8}$/;
const RESEND_COOLDOWN_SECONDS = 60;

function extractApiError(cause: unknown, fallback: string): string {
    if (isAxiosError<{ message?: string }>(cause)) {
        if (typeof cause.response?.data?.message === "string" && cause.response.data.message.trim()) {
            return cause.response.data.message;
        }
        if (!cause.response) {
            return "Không thể kết nối đến API Gateway. Vui lòng kiểm tra kết nối mạng!";
        }
    }
    return fallback;
}

function PhoneAuthForm({ onSuccess }: PhoneAuthFormProps) {
    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [otpSentTo, setOtpSentTo] = useState("");
    const [verifiedAccount, setVerifiedAccount] = useState<AuthResponse | null>(null);
    const [cooldown, setCooldown] = useState(0);
    const [sendingOtp, setSendingOtp] = useState(false);
    const [verifyingOtp, setVerifyingOtp] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [fieldErrors, setFieldErrors] = useState({
        phone: "",
        otp: "",
        password: "",
        confirmPassword: "",
    });

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = window.setTimeout(() => setCooldown((prev) => Math.max(0, prev - 1)), 1000);
        return () => window.clearTimeout(timer);
    }, [cooldown]);

    const normalizedInputPhone = phone.trim().replace(/[\s.\-()]+/g, "");

    const handleSendOtp = async () => {
        if (sendingOtp || cooldown > 0) return;

        if (!normalizedInputPhone) {
            setFieldErrors((prev) => ({ ...prev, phone: "Vui lòng nhập số điện thoại" }));
            return;
        }
        if (!PHONE_INPUT_REGEX.test(normalizedInputPhone)) {
            setFieldErrors((prev) => ({
                ...prev,
                phone: "Số điện thoại không đúng định dạng (vd: 0912345678 hoặc +84912345678)",
            }));
            return;
        }

        try {
            setSendingOtp(true);
            setErrorMessage("");
            setStatusMessage("");
            setFieldErrors((prev) => ({ ...prev, phone: "" }));
            const res = await sendPhoneOtp(normalizedInputPhone, {
                checkNotRegistered: true,
            });
            setOtpSentTo(res.phoneNumber);
            setStatusMessage(
                res.message || `Đã gửi mã OTP về số điện thoại ${res.phoneNumber}.`
            );
            setCooldown(RESEND_COOLDOWN_SECONDS);
        } catch (cause) {
            setErrorMessage(
                extractApiError(cause, "Không thể gửi mã OTP. Vui lòng thử lại.")
            );
        } finally {
            setSendingOtp(false);
        }
    };

    const handleVerifyOtp = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (verifyingOtp) return;

        const nextErrors = {
            phone: "",
            otp: "",
            password: "",
            confirmPassword: "",
        };

        if (!normalizedInputPhone) {
            nextErrors.phone = "Vui lòng nhập số điện thoại";
        } else if (!PHONE_INPUT_REGEX.test(normalizedInputPhone)) {
            nextErrors.phone = "Số điện thoại không đúng định dạng";
        }

        const trimmedOtp = otp.trim();
        if (!trimmedOtp) {
            nextErrors.otp = "Vui lòng nhập mã OTP";
        } else if (!OTP_REGEX.test(trimmedOtp)) {
            nextErrors.otp = "Mã OTP gồm 4 đến 8 chữ số";
        }

        setFieldErrors(nextErrors);
        if (nextErrors.phone || nextErrors.otp) {
            return;
        }

        try {
            setVerifyingOtp(true);
            setErrorMessage("");
            const result = await verifyPhoneOtp({
                phoneNumber: otpSentTo || normalizedInputPhone,
                otp: trimmedOtp,
                createAccount: false,
            });
            const resolvedAccount: AuthResponse = {
                ...result,
                phoneNumber:
                    result.phoneNumber?.trim() || otpSentTo || normalizedInputPhone,
            };
            setVerifiedAccount(resolvedAccount);
            setFieldErrors({ phone: "", otp: "", password: "", confirmPassword: "" });
        } catch (cause) {
            setErrorMessage(
                extractApiError(cause, "Mã OTP không đúng hoặc đã hết hạn!")
            );
        } finally {
            setVerifyingOtp(false);
        }
    };

    const handleSubmitPassword = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!verifiedAccount) return;

        const nextErrors = {
            phone: "",
            otp: "",
            password: "",
            confirmPassword: "",
        };

        if (!password.trim()) {
            nextErrors.password = "Vui lòng nhập mật khẩu";
        } else if (password.length < 8) {
            nextErrors.password = "Mật khẩu phải có ít nhất 8 ký tự";
        }

        if (!confirmPassword.trim()) {
            nextErrors.confirmPassword = "Vui lòng xác nhận mật khẩu";
        } else if (password !== confirmPassword) {
            nextErrors.confirmPassword = "Mật khẩu xác nhận không khớp";
        }

        setFieldErrors(nextErrors);
        if (nextErrors.password || nextErrors.confirmPassword) {
            return;
        }

        await onSuccess(verifiedAccount, password);
    };

    const handleResetPhone = () => {
        setVerifiedAccount(null);
        setOtpSentTo("");
        setOtp("");
        setPassword("");
        setConfirmPassword("");
        setStatusMessage("");
        setErrorMessage("");
        setFieldErrors({ phone: "", otp: "", password: "", confirmPassword: "" });
    };

    if (verifiedAccount) {
        return (
            <form
                className={styles.phoneAuth}
                onSubmit={(e) => void handleSubmitPassword(e)}
                noValidate
            >
                <div className={styles.verifiedBanner} role="status">
                    <span className={styles.verifiedText}>
                        Đã xác minh SĐT: {verifiedAccount.phoneNumber}
                    </span>
                    <button
                        type="button"
                        className={styles.changePhoneBtn}
                        onClick={handleResetPhone}
                    >
                        Đổi số khác
                    </button>
                </div>

                <Input
                    type="password"
                    autoComplete="new-password"
                    label="Mật khẩu"
                    placeholder="Nhập mật khẩu (tối thiểu 8 ký tự)"
                    leftIcon={<Lock size={18} />}
                    value={password}
                    onChange={(e) => {
                        setPassword(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, password: "" }));
                        setErrorMessage("");
                    }}
                    error={fieldErrors.password}
                />

                <Input
                    type="password"
                    autoComplete="new-password"
                    label="Xác nhận mật khẩu"
                    placeholder="Nhập lại mật khẩu"
                    leftIcon={<Lock size={18} />}
                    value={confirmPassword}
                    onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, confirmPassword: "" }));
                        setErrorMessage("");
                    }}
                    error={fieldErrors.confirmPassword}
                />

                {errorMessage && (
                    <p className={styles.error} role="alert">
                        {errorMessage}
                    </p>
                )}

                <Button
                    type="submit"
                    variant="primary"
                    className={styles.submitButton}
                >
                    <span>Tiếp tục</span>
                    <ArrowRight size={17} aria-hidden="true" />
                </Button>
            </form>
        );
    }

    return (
        <form className={styles.phoneAuth} onSubmit={(e) => void handleVerifyOtp(e)} noValidate>
            <div className={styles.phoneRow}>
                <Input
                    type="text"
                    inputMode="tel"
                    autoComplete="tel"
                    label="Số điện thoại"
                    placeholder="0912345678 hoặc +84912345678"
                    leftIcon={<Phone size={18} />}
                    value={phone}
                    onChange={(e) => {
                        setPhone(e.target.value);
                        setFieldErrors((prev) => ({ ...prev, phone: "" }));
                        setErrorMessage("");
                    }}
                    error={fieldErrors.phone}
                />

                <Button
                    type="button"
                    variant="outline"
                    className={styles.sendOtpBtn}
                    loading={sendingOtp}
                    disabled={sendingOtp || verifyingOtp || cooldown > 0}
                    onClick={() => void handleSendOtp()}
                >
                    {sendingOtp
                        ? "Đang gửi..."
                        : cooldown > 0
                          ? `Gửi lại (${cooldown}s)`
                          : otpSentTo
                            ? "Gửi lại OTP"
                            : "Gửi mã OTP"}
                </Button>
            </div>

            {statusMessage && (
                <p className={styles.status} role="status">
                    {statusMessage}
                </p>
            )}

            <Input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                label="Mã OTP xác minh"
                placeholder="Nhập mã OTP 6 chữ số"
                maxLength={8}
                leftIcon={<KeyRound size={18} />}
                value={otp}
                onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, ""));
                    setFieldErrors((prev) => ({ ...prev, otp: "" }));
                    setErrorMessage("");
                }}
                error={fieldErrors.otp}
            />

            {errorMessage && (
                <p className={styles.error} role="alert">
                    {errorMessage}
                </p>
            )}

            <Button
                type="submit"
                variant="primary"
                loading={verifyingOtp}
                disabled={verifyingOtp}
                className={styles.submitButton}
            >
                {verifyingOtp ? (
                    "Đang xác minh OTP..."
                ) : (
                    <>
                        <span>Xác minh OTP</span>
                        <ArrowRight size={17} aria-hidden="true" />
                    </>
                )}
            </Button>
        </form>
    );
}

export default PhoneAuthForm;
