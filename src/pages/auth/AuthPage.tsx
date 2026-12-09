import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import AuthLayout from "../../layouts/templates/auth-layout/AuthLayout";
import LoginForm from "../../features/auth/login-form/LoginForm";
import RegisterForm from "../../features/auth/register/register-form/RegisterForm";
import RoleSelect from "../../features/auth/register/role-select/RoleSelect";
import CandidateForm from "../../features/auth/register/candidate-form/CandidateForm";
import UploadedCvPreview from "../../features/candidate/profile/uploaded-cv-preview/UploadedCvPreview";
import CompanyForm from "../../features/auth/register/company-form/CompanyForm";
import ForgotPasswordModal from "../../features/auth/forgot-password-modal/ForgotPasswordModal";
import ResetPasswordModal from "../../features/auth/reset-password-modal/ResetPasswordModal";
import { hasOAuthCallbackParams } from "../../features/auth/social-login/socialOAuth";
import Toast from "../../components/common/toast/Toast";
import SocialLoginCallback from "./SocialLoginCallback";
import {
    completePhoneRegistration,
    register,
    saveSession,
} from "../../services/authService";
import { saveCandidateProfileWithFiles } from "../../services/candidateProfileService";
import { createCompanyProfile } from "../../services/companyProfileService";
import { ensureRecruiterProfileForPosting } from "../../services/recruiterProfileService";
import { apiErrorMessage } from "../../services/api";

import type {
    AuthResponse,
    RegisterRequest,
    CandidateProfileAttachments,
    CandidateProfileRequest,
    CompanyProfileRequest,
} from "../../types/authTypes";

import { ROLE } from "../../constants/role";
import { getDashboardPath, ROUTES } from "../../routers/routePaths";

type Page =
    | "login"
    | "register"
    | "roleSelect"
    | "candidateForm"
    | "companyForm";

type ModalType = "forgot" | "reset" | null;

// Quản lý điều hướng quay lại
const backMap: Partial<Record<Page, Page>> = {
    roleSelect: "register",
    candidateForm: "roleSelect",
    companyForm: "roleSelect",
};

interface AuthPageProps {
    mode: "login" | "register";
}

function registrationErrorMessage(error: unknown, conflictMessage: string) {
    if (!axios.isAxiosError(error)) return apiErrorMessage(error, "Đăng ký thất bại. Vui lòng thử lại.");
    if (!error.response) return "Không thể kết nối đến API Gateway. Vui lòng kiểm tra kết nối mạng.";

    const status = error.response.status;
    if (status === 400) return apiErrorMessage(error, "Thông tin đăng ký không hợp lệ.");
    if (status === 403) return apiErrorMessage(error, "Bạn không có quyền thực hiện thao tác này.");
    if (status === 409) return apiErrorMessage(error, conflictMessage);
    if (status >= 500) return "Máy chủ đang gặp sự cố. Vui lòng thử lại sau.";
    return apiErrorMessage(error, "Đăng ký thất bại. Vui lòng thử lại.");
}

function AuthPage({ mode }: AuthPageProps) {
    const location = useLocation();

    if (hasOAuthCallbackParams(location)) {
        return <SocialLoginCallback />;
    }

    return <AuthPageContent mode={mode} />;
}

function AuthPageContent({ mode }: AuthPageProps) {
    const navigate = useNavigate();
    const location = useLocation();

    const [currentPage, setCurrentPage] = useState<Page>(mode);
    const [uploadedCv, setUploadedCv] = useState<File | null>(null);
    const [activeModal, setActiveModal] = useState<ModalType>(null);
    const toastMessage = location.state?.toastMessage as string | undefined;

    // Lưu thông tin đăng ký tài khoản
    const [registerData, setRegisterData] = useState<RegisterRequest>({
        email: "",
        password: "",
        role: ROLE.CANDIDATE,
    });
    const [pendingPhoneAuth, setPendingPhoneAuth] = useState<{
        account: AuthResponse;
        password: string;
    } | null>(null);

    // Trạng thái xử lý đăng ký
    const [isRegistering, setIsRegistering] = useState(false);

    // Xử lý nút quay lại
    const backPage = backMap[currentPage];

    const handleBack = backPage
        ? () => {
              if (backPage === "register") {
                  setPendingPhoneAuth(null);
              }
              setCurrentPage(backPage);
          }
        : undefined;

    // Xử lý sau khi đăng nhập thành công: chuyển hướng theo vai trò
    const handleLoginSuccess = (loginResult: AuthResponse) => {
        const dashboard = getDashboardPath(loginResult.role);
        navigate(dashboard ?? ROUTES.HOME, { replace: true });
    };

    const handlePhoneVerified = (verifiedAccount: AuthResponse, password: string) => {
        setPendingPhoneAuth({ account: verifiedAccount, password });
        setRegisterData({
            email: "",
            password: "",
            role: ROLE.CANDIDATE,
        });
        setCurrentPage("roleSelect");
    };

    // Đăng ký tài khoản và tạo hồ sơ Candidate
    const handleRegisterCandidate = async (
        candidateData: CandidateProfileRequest,
        files: CandidateProfileAttachments
    ) => {
        if (isRegistering) return;

        let accountCreated = false;
        try {
            setIsRegistering(true);

            // Bước 1: Tạo/hoàn tất tài khoản Candidate (Email hoặc Số điện thoại OTP)
            let registerResult: AuthResponse;
            let sessionIdentifier: string;

            if (pendingPhoneAuth?.account.accessToken) {
                registerResult = await completePhoneRegistration({
                    accessToken: pendingPhoneAuth.account.accessToken,
                    role: "CANDIDATE",
                    password: pendingPhoneAuth.password,
                });
                sessionIdentifier =
                    registerResult.phoneNumber?.trim() ||
                    pendingPhoneAuth.account.phoneNumber?.trim() ||
                    "";
            } else {
                const accountData: RegisterRequest = {
                    ...registerData,
                    email: registerData.email.trim(),
                    role: ROLE.CANDIDATE,
                };
                registerResult = await register(accountData);
                sessionIdentifier = accountData.email;
            }

            saveSession(registerResult, sessionIdentifier);
            accountCreated = true;
            setPendingPhoneAuth(null);
            const { attachmentWarning, uploadedCv: savedCv } = await saveCandidateProfileWithFiles(candidateData, files);

            if (attachmentWarning) {
                alert(`Đã tạo tài khoản và hồ sơ. ${attachmentWarning}`);
            } else if (!savedCv) {
                alert("Đăng ký tài khoản và hồ sơ thành công");
            }

            if (savedCv) {
                setUploadedCv(savedCv);
            } else {
                navigate(ROUTES.CANDIDATE.PROFILE);
            }

        } catch (error) {
            if (accountCreated) {
                alert(`Tài khoản đã được tạo. ${apiErrorMessage(error, "Hồ sơ ứng viên chưa được lưu. Bạn có thể hoàn tất trên trang hồ sơ.")}`);
                navigate(ROUTES.CANDIDATE.PROFILE, { replace: true });
                return;
            }

            alert(registrationErrorMessage(error, "Email hoặc thông tin đã tồn tại."));

        } finally {
            setIsRegistering(false);
        }
    };

    // Đăng ký tài khoản và tạo hồ sơ Doanh nghiệp (Recruiter)
    const handleRegisterCompany = async (
        companyData: CompanyProfileRequest
    ) => {
        if (isRegistering) return;

        let accountCreated = false;
        let companyCreated = false;
        try {
            setIsRegistering(true);

            // Bước 1: Tạo/hoàn tất tài khoản Recruiter (Email hoặc Số điện thoại OTP)
            let registerResult: AuthResponse;
            let sessionIdentifier: string;

            if (pendingPhoneAuth?.account.accessToken) {
                registerResult = await completePhoneRegistration({
                    accessToken: pendingPhoneAuth.account.accessToken,
                    role: "RECRUITER",
                    password: pendingPhoneAuth.password,
                });
                sessionIdentifier =
                    registerResult.phoneNumber?.trim() ||
                    pendingPhoneAuth.account.phoneNumber?.trim() ||
                    "";
            } else {
                const accountData: RegisterRequest = {
                    ...registerData,
                    email: registerData.email.trim(),
                    role: ROLE.RECRUITER,
                };
                registerResult = await register(accountData);
                sessionIdentifier = accountData.email;
            }

            saveSession(registerResult, sessionIdentifier);
            accountCreated = true;
            setPendingPhoneAuth(null);
            const company = await createCompanyProfile(companyData);
            if (!company?.companyId) throw new Error("API chưa xác nhận mã hồ sơ doanh nghiệp.");
            companyCreated = true;
            await ensureRecruiterProfileForPosting(company.companyId);

            // Thông báo thành công
            alert("Đăng ký tài khoản và hồ sơ doanh nghiệp thành công");

            // Bước 3: Chuyển hướng sang trang Recruiter Profile
            navigate(ROUTES.RECRUITER.PROFILE);

        } catch (error) {
            if (accountCreated) {
                const fallback = companyCreated ? "Chưa hoàn tất liên kết nhà tuyển dụng." : "Chưa xác nhận được hồ sơ doanh nghiệp.";
                navigate(ROUTES.RECRUITER.PROFILE, {
                    replace: true,
                    state: {
                        profileSection: companyCreated ? "Đội ngũ" : "Doanh nghiệp",
                        enrollmentWarning: `Tài khoản đã được tạo. ${apiErrorMessage(error, fallback)}`,
                    },
                });
                return;
            }

            alert(registrationErrorMessage(error, "Email hoặc mã số doanh nghiệp đã tồn tại."));
        } finally {
            setIsRegistering(false);
        }
    };

    return (
        <AuthLayout onBack={handleBack}>
            {toastMessage && (
                <Toast
                    message={toastMessage}
                    type="success"
                    onClose={() => navigate(location.pathname, { replace: true, state: null })}
                />
            )}

            {/* Đăng nhập */}
            {currentPage === "login" && (
                <LoginForm
                    onRegister={() => navigate(ROUTES.REGISTER)}
                    onForgotPassword={() => setActiveModal("forgot")}
                    onLoginSuccess={handleLoginSuccess}
                />
            )}

            {/* Đăng ký tài khoản */}
            {currentPage === "register" && (
                <RegisterForm
                    onLogin={() => navigate(ROUTES.LOGIN)}
                    onPhoneVerified={handlePhoneVerified}
                    onContinue={(email, password) => {
                        setPendingPhoneAuth(null);
                        setRegisterData({
                            email,
                            password,
                            role: ROLE.CANDIDATE,
                        });

                        setCurrentPage("roleSelect");
                    }}
                />
            )}

            {/* Chọn vai trò */}
            {currentPage === "roleSelect" && (
                <RoleSelect
                    onBack={() => {
                        setPendingPhoneAuth(null);
                        setCurrentPage("register");
                    }}
                    onSelectCandidate={() => {
                        setRegisterData((prev) => ({
                            ...prev,
                            role: ROLE.CANDIDATE,
                        }));

                        setCurrentPage("candidateForm");
                    }}
                    onSelectCompany={() => {
                        setRegisterData((prev) => ({
                            ...prev,
                            role: ROLE.COMPANY,
                        }));
                        setCurrentPage("companyForm");
                    }}
                />
            )}

            {/* Đăng ký hồ sơ Candidate */}
            {currentPage === "candidateForm" && (
                <CandidateForm
                    onBack={() => setCurrentPage("roleSelect")}
                    onSubmit={handleRegisterCandidate}
                    initialPhone={pendingPhoneAuth?.account.phoneNumber ?? undefined}
                    lockPhone={Boolean(pendingPhoneAuth?.account.phoneNumber)}
                />
            )}

            {/* Đăng ký hồ sơ Company */}
            {currentPage === "companyForm" && (
                <CompanyForm
                    onBack={() => setCurrentPage("roleSelect")}
                    onSubmit={handleRegisterCompany}
                    isLoading={isRegistering}
                />
            )}

            {/* Quên mật khẩu */}
            <ForgotPasswordModal
                isOpen={activeModal === "forgot"}
                onClose={() => setActiveModal(null)}
                onContinue={() => setActiveModal("reset")}
            />

            {/* Đặt lại mật khẩu */}
            <ResetPasswordModal
                isOpen={activeModal === "reset"}
                onClose={() => setActiveModal(null)}
                onBack={() => setActiveModal("forgot")}
            />

            {uploadedCv && (
                <UploadedCvPreview file={uploadedCv} onClose={() => navigate(ROUTES.CANDIDATE.PROFILE, { replace: true })} />
            )}
        </AuthLayout>
    );
}

export default AuthPage;
