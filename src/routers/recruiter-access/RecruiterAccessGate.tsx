import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { ArrowRight, Building2, Check, Clock3, LockKeyhole, LogOut, Mail, RefreshCw } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import logo from "../../assets/logo.png";
import Button from "../../components/common/button/Button";
import Spinner from "../../components/common/spinner/Spinner";
import { ROLE } from "../../constants/role";
import EditCompanyModal from "../../features/company/profile/edit-company-modal/EditCompanyModal";
import { apiErrorMessage } from "../../services/api";
import { logout, updateSessionRole } from "../../services/authService";
import { getCompanyAccess, getCompanyProfile, getVerifiedCompanyAccess } from "../../services/companyProfileService";
import type { CompanyAccess, CompanyProfileResponse } from "../../types/authTypes";
import { ROUTES } from "../routePaths";
import styles from "./RecruiterAccessGate.module.css";

const states = {
    MISSING: {
        title: "Hoàn tất hồ sơ doanh nghiệp",
        description: "Gửi thông tin doanh nghiệp để quản trị viên duyệt trước khi bạn có thể tuyển dụng.",
    },
    PENDING: {
        title: "Hồ sơ đang chờ duyệt",
        description: "Hồ sơ doanh nghiệp đã được gửi để quản trị viên xem xét. Trong lúc chờ, bạn vẫn có thể xem các tin tuyển dụng công khai.",
    },
    REJECTED: {
        title: "Hồ sơ doanh nghiệp cần bổ sung",
        description: "Chỉnh sửa thông tin doanh nghiệp và gửi lại để quản trị viên xem xét.",
    },
};

function RecruiterAccessGate({ children }: { children?: ReactNode }) {
    const { state } = useLocation();
    const navigate = useNavigate();
    const isEnrollment = children === undefined;
    const [result, setResult] = useState<{ attempt: number; access?: CompanyAccess; error?: string } | undefined>(() => {
        const access = getVerifiedCompanyAccess();
        return access ? { attempt: 0, access } : undefined;
    });
    const [editError, setEditError] = useState("");
    const [attempt, setAttempt] = useState(0);
    const [companyForEdit, setCompanyForEdit] = useState<CompanyProfileResponse | null>();
    const [loadingProfile, setLoadingProfile] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("accessToken");
        let active = true;
        void getCompanyAccess()
            .then((result) => {
                if (!active || token !== localStorage.getItem("accessToken")) return;
                const role = result.verificationStatus === "VERIFIED" ? ROLE.RECRUITER : ROLE.RECRUITER_APPLICANT;
                if (role === ROLE.RECRUITER || isEnrollment) updateSessionRole(role);
                setResult({ attempt, access: result });
            })
            .catch((cause: unknown) => {
                if (!active || token !== localStorage.getItem("accessToken")) return;
                setResult({
                    attempt,
                    error: apiErrorMessage(cause, "Không kiểm tra được trạng thái duyệt doanh nghiệp. Hãy thử lại."),
                });
            });
        return () => { active = false; };
    }, [attempt, isEnrollment]);

    const access = result?.access;
    const loading = !result;
    const refreshing = result?.attempt !== attempt;

    function refresh() {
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
    const pending = status === "PENDING";
    const needsEmail = pending && access?.owner && access.hasContactEmail === false;
    const canEdit = status === "MISSING" || (status === "REJECTED" && access?.owner) || needsEmail;

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <Link to={ROUTES.HOME} className={styles.brand} aria-label="SIRS, trang chủ">
                    <img src={logo} alt="" />
                </Link>
                <button type="button" className={styles.signOut} disabled={loggingOut} onClick={() => void signOut()}>
                    <LogOut size={17} aria-hidden="true" /> Đăng xuất
                </button>
            </header>

            <main className={styles.main}>
                <section className={styles.panel} data-pending={pending ? "" : undefined} aria-labelledby="company-access-title">
                    <div className={styles.summary}>
                        <h1 id="company-access-title">{screen?.title ?? "Xác minh quyền tuyển dụng"}</h1>
                        {access?.companyName && (
                            <p className={styles.companyName}><Building2 size={18} aria-hidden="true" />{access.companyName}</p>
                        )}
                        {screen && <p className={styles.description}>{screen.description}</p>}
                        {status === "REJECTED" && access?.rejectionReason && (
                            <div className={styles.reason}>
                                <strong>Lý do từ chối</strong>
                                <p>{access.rejectionReason}</p>
                            </div>
                        )}
                        {error && <p className={styles.error} role="alert">{error}</p>}
                        {loading && <Spinner size="sm" label="Đang kiểm tra trạng thái…" />}
                        {!loading && (
                            <div className={styles.actions}>
                                {pending && (
                                    <Link className={styles.homeAction} to={ROUTES.HOME}>
                                        Về trang chủ <ArrowRight size={18} aria-hidden="true" />
                                    </Link>
                                )}
                                {canEdit && (
                                    <Button type="button" variant={pending ? "outline" : "primary"} loading={loadingProfile} onClick={() => void editCompany()}>
                                        {needsEmail ? "Bổ sung email" : status === "MISSING" ? "Tạo hồ sơ doanh nghiệp" : "Chỉnh sửa và gửi lại"}
                                    </Button>
                                )}
                                {status !== "MISSING" && (
                                    <button type="button" className={styles.refresh} disabled={refreshing} aria-busy={refreshing} onClick={refresh}>
                                        <RefreshCw size={16} aria-hidden="true" /> Kiểm tra trạng thái
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {pending && (
                        <div className={styles.progress}>
                            <h2>Tiến độ hồ sơ</h2>
                            <ol className={styles.steps}>
                                <li data-step="complete">
                                    <span className={styles.stepIcon}><Check size={18} aria-hidden="true" /></span>
                                    <span>Đã nộp hồ sơ</span>
                                </li>
                                <li data-step="current" aria-current="step">
                                    <span className={styles.stepIcon}><Clock3 size={18} aria-hidden="true" /></span>
                                    <span>Chờ quản trị viên duyệt</span>
                                </li>
                                <li>
                                    <span className={styles.stepIcon}><LockKeyhole size={17} aria-hidden="true" /></span>
                                    <span>Kích hoạt quyền tuyển dụng</span>
                                </li>
                            </ol>
                            <p className={styles.mailNote}>
                                <Mail size={18} aria-hidden="true" />
                                {needsEmail ? "Bổ sung email để nhận kết quả duyệt." : "SIRS sẽ gửi email khi hồ sơ được duyệt."}
                            </p>
                        </div>
                    )}
                </section>
            </main>

            {companyForEdit !== undefined && (
                <EditCompanyModal company={companyForEdit} onClose={() => setCompanyForEdit(undefined)} onSaved={() => {
                    setCompanyForEdit(undefined);
                    refresh();
                }} />
            )}
        </div>
    );
}

export default RecruiterAccessGate;
