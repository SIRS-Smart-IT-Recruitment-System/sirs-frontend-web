import { getApp, getApps, initializeApp } from "firebase/app";
import {
    getAuth,
    RecaptchaVerifier,
    signInWithPhoneNumber,
    signOut,
    type Auth,
    type ConfirmationResult,
} from "firebase/auth";

const firebaseConfig = {
    apiKey: (import.meta.env.VITE_FIREBASE_API_KEY as string | undefined)?.trim() || "",
    authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined)?.trim() || "",
    projectId: (import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined)?.trim() || "",
    storageBucket:
        (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined)?.trim() || undefined,
    messagingSenderId:
        (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined)?.trim() ||
        undefined,
    appId: (import.meta.env.VITE_FIREBASE_APP_ID as string | undefined)?.trim() || undefined,
};

export const firebasePhoneConfigured = Boolean(
    firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId
);

function getFirebaseAuth(): Auth {
    if (!firebasePhoneConfigured) {
        throw new Error(
            "Chưa cấu hình Firebase Phone Auth (thiếu VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID)."
        );
    }
    const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    const auth = getAuth(app);
    auth.languageCode = "vi";
    return auth;
}

export function normalizePhoneToE164(rawPhone: string): string {
    const cleaned = rawPhone.trim().replace(/[\s.\-()]+/g, "");
    if (/^0\d{9,10}$/.test(cleaned)) {
        return `+84${cleaned.slice(1)}`;
    }
    if (/^84\d{9,10}$/.test(cleaned)) {
        return `+${cleaned}`;
    }
    return cleaned;
}

export function formatFirebasePhoneError(cause: unknown, fallback: string): string {
    const code =
        typeof cause === "object" && cause !== null && "code" in cause
            ? String((cause as { code?: unknown }).code)
            : "";
    const detail = cause instanceof Error ? cause.message : "";
    switch (code) {
        case "auth/invalid-phone-number":
            return "Số điện thoại không hợp lệ (ví dụ: 0912345678 hoặc +84912345678).";
        case "auth/too-many-requests":
            return "Bạn đã yêu cầu gửi mã OTP quá nhiều lần. Vui lòng đợi một lát rồi thử lại.";
        case "auth/quota-exceeded":
            return "Đã hết hạn mức gửi SMS miễn phí hôm nay trên Firebase.";
        case "auth/billing-not-enabled":
            return "Firebase yêu cầu bật gói Blaze (Pay-as-you-go) để gửi SMS thật, hoặc dùng số test trong Phone numbers for testing.";
        case "auth/operation-not-allowed":
            if (/region/i.test(detail)) {
                return "Chưa cho phép gửi SMS tới Việt Nam (+84) trong Authentication → Settings → SMS region policy trên Firebase.";
            }
            return `Firebase từ chối gửi OTP (auth/operation-not-allowed). Hãy kiểm tra SMS region policy (+84) hoặc gói Spark/số test trên Firebase.${detail ? ` (${detail})` : ""}`;
        case "auth/unauthorized-domain":
            return "Tên miền hiện tại chưa được thêm vào Authorized domains trong Firebase Authentication.";
        case "auth/captcha-check-failed":
            return "Xác thực reCAPTCHA không thành công. Hãy thử bấm gửi lại mã OTP.";
        case "auth/invalid-verification-code":
            return "Mã OTP không đúng. Vui lòng kiểm tra lại tin nhắn.";
        case "auth/code-expired":
            return "Mã OTP đã hết hạn. Vui lòng bấm Gửi lại mã OTP.";
        default:
            return cause instanceof Error && cause.message ? cause.message : fallback;
    }
}

export function createPhoneRecaptcha(containerElement: HTMLElement): RecaptchaVerifier {
    const auth = getFirebaseAuth();
    return new RecaptchaVerifier(auth, containerElement, {
        size: "invisible",
    });
}

export async function sendFirebasePhoneOtp(
    rawPhone: string,
    verifier: RecaptchaVerifier
): Promise<{ phoneNumber: string; confirmationResult: ConfirmationResult }> {
    const auth = getFirebaseAuth();
    const phoneNumber = normalizePhoneToE164(rawPhone);
    const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, verifier);
    return { phoneNumber, confirmationResult };
}

export async function confirmFirebasePhoneOtp(
    confirmationResult: ConfirmationResult,
    otp: string
): Promise<string> {
    const credential = await confirmationResult.confirm(otp.trim());
    const idToken = await credential.user.getIdToken();
    try {
        await signOut(getFirebaseAuth());
    } catch {
        // Ignore cleanup sign-out failure; SIRS manages its own session.
    }
    return idToken;
}
