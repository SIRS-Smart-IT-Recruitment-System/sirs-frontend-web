import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Building2, Clock3, RefreshCw } from "lucide-react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";

import Button from "../../components/common/button/Button";
import Spinner from "../../components/common/spinner/Spinner";
import { ROLE } from "../../constants/role";
import EditCompanyModal from "../../features/company/profile/edit-company-modal/EditCompanyModal";
import AuthLayout from "../../layouts/templates/auth-layout/AuthLayout";
import { apiErrorMessage } from "../../services/api";
import { logout, updateSessionRole } from "../../services/authService";
import { getCompanyAccess, getCompanyProfile } from "../../services/companyProfileService";
import type { CompanyAccess, CompanyProfileResponse } from "../../types/authTypes";
import { ROUTES } from "../routePaths";
import styles from "./RecruiterAccessGate.module.css";

const states = {
    MISSING: {
        title: "Hoàn tất hồ sơ doanh nghiệp",
        description: "Gửi thông tin doanh nghiệp để quản trị viên duyệt trước khi bạn có thể tuyển dụng.",
    },
    PENDING: {
        title: "Hồ sơ doanh nghiệp đang chờ duyệt",
        description: "Tài khoản sẽ được kích hoạt với vai trò Nhà tuyển dụng sau khi quản trị viên duyệt thông tin doanh nghiệp.",
    },
    REJECTED: {
        title: "Hồ sơ doanh nghiệp cần bổ sung",
        description: "Chỉnh sửa thông tin doanh nghiệp và gửi lại để quản trị viên xem xét.",
    },
};

function RecruiterAccessGate({ children }: { children?: ReactNode }) {
    const { pathname, state } = useLocation();
    const navigate = useNavigate();
    const isEnrollment = children === undefined;
    const [checked, setChecked] = useState<{ path: string; access?: CompanyAccess; error?: string }>();
    const [editError, setEditError] = useState("");
    const [attempt, setAttempt] = useState(0);
    const [companyForEdit, setCompanyForEdit] = useState<CompanyProfileResponse | null>();
    const [loadingProfile, setLoadingProfile] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        void getCompanyAccess(controller.signal)
            .then((result) => {
                if (controller.signal.aborted) return;
                const role = result.verificationStatus === "VERIFIED" ? ROLE.RECRUITER : ROLE.RECRUITER_APPLICANT;
                if (role === ROLE.RECRUITER || isEnrollment) updateSessionRole(role);
                setChecked({ path: pathname, access: result });
            })
            .catch((cause: unknown) => {
                if (controller.signal.aborted) return;
                setChecked({
                    path: pathname,
                    error: apiErrorMessage(cause, "Không kiểm tra được trạng thái duyệt doanh nghiệp. Hãy thử lại."),
                });
            });
        return () => controller.abort();
    }, [pathname, attempt, isEnrollment]);

    const result = checked?.path === pathname ? checked : undefined;
    const access = result?.access;
    const loading = !result;

    function refresh() {
        setChecked(undefined);
        setEditError("");
        setAttempt((value) => value + 1);
    }

    async function editCompany() {
        if (access?.verificationStatus === "MISSING") {
            setCompanyForEdit(null);
            return;
        }

        setLoadingProfile(true);
        setEditError("");
        try {
            const company = await getCompanyProfile();
            if (!company) throw new Error("Không tìm thấy hồ sơ doanh nghiệp để chỉnh sửa.");
            setCompanyForEdit(company);
        } catch (cause) {
            setEditError(apiErrorMessage(cause, "Không tải được hồ sơ doanh nghiệp. Hãy thử lại."));
        } finally {
            setLoadingProfile(false);
        }
    }

    async function signOut() {
        setLoggingOut(true);
        try {
            await logout();
        } catch {
            // logout clears the local session even if the remote call fails.
        } finally {
            navigate(ROUTES.LOGIN, { replace: true });
        }
    }

    const status = access?.verificationStatus;
    if (status === "VERIFIED") return children ?? <Navigate to={ROUTES.RECRUITER.DASHBOARD} replace />;
    if (status && !isEnrollment) return <Navigate to={ROUTES.RECRUITER.ENROLLMENT} replace state={state} />;

    const screen = status ? states[status] : undefined;
    const registrationWarning = status === "MISSING" && typeof state?.enrollmentWarning === "string"
        ? state.enrollmentWarning : "";
    const error = editError || result?.error || registrationWarning;

    return (
        <AuthLayout>
            <section className={styles.panel} aria-labelledby="company-access-title">
                <span className={styles.icon} aria-hidden="true">
                    {status === "PENDING" ? <Clock3 size={24} /> : <Building2 size={24} />}
                </span>
                <h1 id="company-access-title">{screen?.title ?? "Xác minh quyền tuyển dụng"}</h1>
                {access?.companyName && <p className={styles.companyName}>{access.companyName}</p>}
                {screen && <p className={styles.description}>{screen.description}</p>}
                {status === "REJECTED" && access?.rejectionReason && (
                    <div className={styles.reason}>
                        <strong>Lý do từ chối</strong>
                        <p>{access.rejectionReason}</p>
                    </div>
                )}
                {error && <p className={styles.error} role="alert">{error}</p>}
                {loading && <Spinner size="sm" label="Đang kiểm tra trạng thái…" />}
                <div className={styles.actions}>
                    {screen && (status === "MISSING" || access?.owner) && status !== "PENDING" && (
                        <Button type="button" loading={loadingProfile} disabled={loading} onClick={() => void editCompany()}>
                            {status === "MISSING" ? "Tạo hồ sơ doanh nghiệp" : "Chỉnh sửa và gửi lại"}
                        </Button>
                    )}
                    {(!screen || status !== "MISSING") && (
                        <Button type="button" variant={status === "PENDING" ? "primary" : "outline"} disabled={loading} onClick={refresh}>
                            <RefreshCw size={16} aria-hidden="true" />Kiểm tra lại
                        </Button>
                    )}
                    <Button type="button" variant="outline" loading={loggingOut} onClick={() => void signOut()}>
                        Đăng xuất
                    </Button>
                </div>
            </section>

            {companyForEdit !== undefined && (
                <EditCompanyModal company={companyForEdit} onClose={() => setCompanyForEdit(undefined)} onSaved={() => {
                    setCompanyForEdit(undefined);
                    refresh();
                }} />
            )}
        </AuthLayout>
    );
}

export default RecruiterAccessGate;
