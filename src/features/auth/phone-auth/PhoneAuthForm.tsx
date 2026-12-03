import { useEffect, useRef, useState } from "react";
import { isAxiosError } from "axios";
import type { ConfirmationResult, RecaptchaVerifier } from "firebase/auth";
import { KeyRound, Phone, ArrowRight } from "lucide-react";

import { Button, Input } from "../../../components/common";
import {
    saveSession,
    sendPhoneOtp,
    verifyFirebasePhone,
    verifyPhoneOtp,
} from "../../../services/authService";
import type { OAuthRole } from "../../../services/authService";
import type { AuthResponse } from "../../../types/authTypes";
import {
    confirmFirebasePhoneOtp,
    createPhoneRecaptcha,
    firebasePhoneConfigured,
    formatFirebasePhoneError,
    sendFirebasePhoneOtp,
} from "./firebasePhoneAuth";
import styles from "./PhoneAuthForm.module.css";

interface PhoneAuthFormProps {
    mode: "login" | "register";
    onSuccess: (account: AuthResponse) => void | Promise<void>;
}

const PHONE_INPUT_REGEX = /^(0\d{9,10}|\+?84\d{9,10}|\+[1-9]\d{7,14})$/;
const OTP_REGEX = /^\d{4,8}$/;
const RESEND_COOLDOWN_SECONDS = 60;

const ROLE_OPTIONS: Array<{ value: OAuthRole; label: string }> = [
    { value: "CANDIDATE", label: "Ứng viên" },
    { value: "RECRUITER", label: "Nhà tuyển dụng" },
];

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

function PhoneAuthForm({ mode, onSuccess }: PhoneAuthFormProps) {
    const [phone, setPhone] = useState("");
    const [otp, setOtp] = useState("");
    const [selectedRole, setSelectedRole] = useState<OAuthRole>("CANDIDATE");
    const [otpSentTo, setOtpSentTo] = useState("");
    const [cooldown, setCooldown] = useState(0);
    const [sendingOtp, setSendingOtp] = useState(false);
    const [verifyingOtp, setVerifyingOtp] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [fieldErrors, setFieldErrors] = useState({ phone: "", otp: "" });

    const recaptchaHostRef = useRef<HTMLDivElement>(null);
    const recaptchaVerifierRef = useRef<RecaptchaVerifier | null>(null);
    const confirmationRef = useRef<ConfirmationResult | null>(null);

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = window.setTimeout(() => setCooldown((prev) => Math.max(0, prev - 1)), 1000);
        return () => window.clearTimeout(timer);
    }, [cooldown]);

    const resetRecaptcha = () => {
        if (recaptchaVerifierRef.current) {
            try {
                recaptchaVerifierRef.current.clear();
            } catch {
                // Ignore if already cleared.
            }
            recaptchaVerifierRef.current = null;
        }
        recaptchaHostRef.current?.replaceChildren();
    };

    useEffect(() => resetRecaptcha, []);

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
                phone: "Số điện thoại không đúng định dạng",
            }));
            return;
        }

        try {
            setSendingOtp(true);
            setErrorMessage("");
            setStatusMessage("");
            setFieldErrors((prev) => ({ ...prev, phone: "" }));

            if (firebasePhoneConfigured) {
                resetRecaptcha();
                if (!recaptchaHostRef.current) {
                    throw new Error("Không khởi tạo được vùng xác thực reCAPTCHA.");
                }
                // Mount onto a fresh child node so reCAPTCHA never sees a previously rendered element.
                const freshContainer = document.createElement("div");
                recaptchaHostRef.current.appendChild(freshContainer);
                const verifier = createPhoneRecaptcha(freshContainer);
                recaptchaVerifierRef.current = verifier;
                const { phoneNumber, confirmationResult } = await sendFirebasePhoneOtp(
                    normalizedInputPhone,
                    verifier
                );
                confirmationRef.current = confirmationResult;
                setOtpSentTo(phoneNumber);
                setStatusMessage(`Đã gửi mã OTP về số điện thoại ${phoneNumber}.`);
            } else {
                const res = await sendPhoneOtp(normalizedInputPhone);
                confirmationRef.current = null;
                setOtpSentTo(res.phoneNumber);
                setStatusMessage(
                    res.message || `Đã gửi mã OTP về số điện thoại ${res.phoneNumber}.`
                );
            }
            setCooldown(RESEND_COOLDOWN_SECONDS);
        } catch (cause) {
            if (firebasePhoneConfigured) {
                resetRecaptcha();
                setErrorMessage(
                    formatFirebasePhoneError(cause, "Không thể gửi mã OTP. Vui lòng thử lại.")
                );
            } else {
                setErrorMessage(
                    extractApiError(cause, "Không thể gửi mã OTP. Vui lòng thử lại.")
                );
            }
        } finally {
            setSendingOtp(false);
        }
    };

    const handleVerifyOtp = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (verifyingOtp) return;

        const nextErrors = { phone: "", otp: "" };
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
        if (nextErrors.phone || nextErrors.otp) return;

        if (firebasePhoneConfigured && !confirmationRef.current) {
            setErrorMessage("Vui lòng bấm \"Gửi mã OTP\" trước khi xác nhận.");
            return;
        }

        try {
            setVerifyingOtp(true);
            setErrorMessage("");
            const role = mode === "register" ? selectedRole : undefined;

            let result: AuthResponse;
            if (firebasePhoneConfigured && confirmationRef.current) {
                const firebaseIdToken = await confirmFirebasePhoneOtp(
                    confirmationRef.current,
                    trimmedOtp
                );
                result = await verifyFirebasePhone({ firebaseIdToken, role });
            } else {
                result = await verifyPhoneOtp({
                    phoneNumber: otpSentTo || normalizedInputPhone,
                    otp: trimmedOtp,
                    role,
                });
            }

            saveSession(result, result.phoneNumber?.trim() || normalizedInputPhone);
            await onSuccess(result);
        } catch (cause) {
            if (isAxiosError(cause)) {
                setErrorMessage(
                    extractApiError(cause, "Không thể xác thực tài khoản với máy chủ SIRS.")
                );
            } else if (firebasePhoneConfigured) {
                setErrorMessage(
                    formatFirebasePhoneError(cause, "Mã OTP không đúng hoặc đã hết hạn!")
                );
            } else {
                setErrorMessage("Mã OTP không đúng hoặc đã hết hạn!");
            }
        } finally {
            setVerifyingOtp(false);
        }
    };

    return (
        <form className={styles.phoneAuth} onSubmit={(e) => void handleVerifyOtp(e)} noValidate>
            {mode === "register" && (
                <div className={styles.rolePicker} role="group" aria-label="Chọn vai trò đăng ký">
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
                                disabled={sendingOtp || verifyingOtp}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className={styles.phoneRow}>
                <Input
                    type="text"
                    inputMode="tel"
                    autoComplete="tel"
                    label="Số điện thoại"
                    placeholder="Nhập số điện thoại của bạn"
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

            <div ref={recaptchaHostRef} aria-hidden="true" />

            {statusMessage && (
                <p className={styles.status} role="status">
                    {statusMessage}
                </p>
            )}

            <Input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                label="Mã OTP"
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
                    "Đang xác thực..."
                ) : (
                    <>
                        <span>
                            {mode === "register"
                                ? "Xác nhận & Đăng ký"
                                : "Xác nhận & Đăng nhập"}
                        </span>
                        <ArrowRight size={17} aria-hidden="true" />
                    </>
                )}
            </Button>
        </form>
    );
}

export default PhoneAuthForm;
