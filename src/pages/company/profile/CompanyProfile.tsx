import { useEffect, useState } from "react";
import { isAxiosError } from "axios";

import { Building2, Plus, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../../routers/routePaths";
import ui from "../../../features/company/recruitment/recruitment-ui/RecruitmentUI.module.css";
import Button from "../../../components/common/button/Button";
import CompanyProfileSummary from "../../../features/company/profile/company-profile-summary/CompanyProfileSummary";
import CompanyStatistics from "../../../features/company/profile/profile-statistics/CompanyStatistics";
import ActiveJobs from "../../../features/company/profile/active-jobs/ActiveJobs";
import CompanyTeam from "../../../features/company/profile/company-team/CompanyTeam";
import RecruitmentExpertise from "../../../features/company/profile/recruitment-expertise/RecruitmentExpertise";
import RecruitmentActivity from "../../../features/company/profile/recruitment-activity/RecruitmentActivity";
import RecruitmentTools from "../../../features/company/profile/recruitment-tools/RecruitmentTools";
import InterviewSchedule from "../../../features/company/profile/interview-schedule/InterviewSchedule";
import CompanyRecords from "../../../features/company/profile/company-records/CompanyRecords";
import EditCompanyModal from "../../../features/company/profile/edit-company-modal/EditCompanyModal";
import { COMPANY_JOB_PREVIEW_ITEMS } from "../../../constants/jobPreviewData";
import { getCompanyProfile } from "../../../services/companyProfileService";
import type { CompanyProfileResponse } from "../../../types/authTypes";
import ProfileFeedback from "../../../components/shared/profile/profile-feedback/ProfileFeedback";
import styles from "./CompanyProfile.module.css";
import RecruiterContact from "../../../features/company/profile/recruiter-contact/RecruiterContact";

const openJobs = COMPANY_JOB_PREVIEW_ITEMS.filter((job) => job.status === "Đang mở");

type ProfileSection = "Tổng quan minh họa" | "Cá nhân" | "Doanh nghiệp" | "Đội ngũ";

function CompanyProfile() {
    const [section, setSection] = useState<ProfileSection>("Tổng quan minh họa");
    const sections: ProfileSection[] = ["Tổng quan minh họa", "Cá nhân", "Doanh nghiệp", "Đội ngũ"];

    return (
        <div className={ui.page}>
            <nav className={ui.segmented} aria-label="Mục hồ sơ">
                {sections.map(label => (
                    <button key={label} aria-pressed={section === label} onClick={() => setSection(label)}>
                        {label}
                    </button>
                ))}
            </nav>
            {section === "Tổng quan minh họa" ? (
                <>
                    <header className={ui.heading}>
                        <div><h1>Hồ sơ nhà tuyển dụng</h1><p>Thông tin doanh nghiệp, thành viên và hoạt động tuyển dụng.</p></div>
                        <div className={styles.sampleActions}>
                            <Button variant="outline" onClick={() => setSection("Đội ngũ")}><Users size={16} /> Đội ngũ</Button>
                            <Link className={ui.primaryLink} to={ROUTES.RECRUITER.JOB_CREATE}><Plus size={16} /> Tạo tin mới</Link>
                        </div>
                    </header>
                    <CompanyStatistics openJobs={openJobs.length} />
                    <section className={styles.sampleHeader} aria-label="Hồ sơ minh họa">
                        <Building2 size={32} aria-hidden="true" />
                        <div>
                            <small>Doanh nghiệp minh họa</small>
                            <h2>Tập đoàn Công nghệ VinTech</h2>
                            <p>nghiadang321@gmail.com · +84 (0) 28 7300 8888</p>
                            <p>Tầng 12, Tòa nhà VinTech Tower, Quận 1, TP. Hồ Chí Minh</p>
                            <div className={styles.specialties}><span>Fintech & Banking</span><span>Hệ thống phân tán</span><span>AI & Cloud Infrastructure</span></div>
                        </div>
                        <Button variant="outline" onClick={() => setSection("Doanh nghiệp")}>Xem hồ sơ doanh nghiệp</Button>
                    </section>
                    <p className={styles.previewNotice}>Dữ liệu minh họa cho hồ sơ, hiệu quả và hoạt động tuyển dụng.</p>
                    <div className={styles.columns}>
                        <div className={styles.stack}>
                            <ActiveJobs jobs={openJobs} />
                            <RecruitmentExpertise />
                            <RecruitmentActivity />
                        </div>
                        <aside className={styles.stack}>
                            <section><h2>Đội ngũ tuyển dụng</h2><button className={ui.textButton} onClick={() => setSection("Đội ngũ")}>Xem thành viên doanh nghiệp →</button></section>
                            <RecruitmentTools />
                            <InterviewSchedule />
                        </aside>
                    </div>
                </>
            ) : section === "Cá nhân" ? <RecruiterContact /> : <LiveCompanyProfile section={section} />}
        </div>
    );
}

function LiveCompanyProfile({ section }: { section: "Doanh nghiệp" | "Đội ngũ" }) {
    const email = localStorage.getItem("accountEmail");
    const [company, setCompany] = useState<CompanyProfileResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [requiresLogin, setRequiresLogin] = useState(false);
    const [editing, setEditing] = useState(false);
    const [saved, setSaved] = useState("");
    const [missing, setMissing] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;
        getCompanyProfile()
            .then((data) => {
                if (!data?.companyId) throw new Error("Thiếu mã hồ sơ doanh nghiệp");
                if (active) setCompany(data);
            })
            .catch((err) => {
                if (!active) return;
                const status = isAxiosError(err) ? err.response?.status : undefined;
                setRequiresLogin(status === 401);
                switch (status) {
                    case 401: setError("Phiên đăng nhập không được chấp nhận. Vui lòng đăng nhập lại để xem hồ sơ."); break;
                    case 403: setError("Tài khoản hiện tại chưa có quyền xem hồ sơ doanh nghiệp."); break;
                    case 404: setMissing(true); break;
                    default: setError(status ? `Dịch vụ hồ sơ trả về lỗi ${status}. Bạn có thể thử tải lại.` : "Không nhận được phản hồi từ dịch vụ hồ sơ. Hãy kiểm tra kết nối rồi thử lại.");
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [attempt]);

    function retryCompany() {
        setLoading(true);
        setError("");
        setRequiresLogin(false);
        setAttempt((previous) => previous + 1);
    }

    function handleSaved(updated: CompanyProfileResponse) {
        setCompany(updated);
        setSaved(company ? "Đã cập nhật hồ sơ doanh nghiệp." : "Đã tạo hồ sơ doanh nghiệp.");
        setMissing(false);
        setEditing(false);
    }

    return (
        <>
            <header className={ui.heading}><h1>{section === "Doanh nghiệp" ? "Hồ sơ doanh nghiệp" : "Đội ngũ tuyển dụng"}</h1></header>
            {section === "Doanh nghiệp" && <>
                <CompanyProfileSummary
                    company={company}
                    email={email}
                    loading={loading}
                    onEdit={() => {
                        setSaved("");
                        setEditing(true);
                    }}
                />
                {missing && (
                    <div className={ui.quick}>
                        <p>Tài khoản của bạn chưa có hồ sơ doanh nghiệp.</p>
                        <Button onClick={() => setEditing(true)}>Nhập thông tin doanh nghiệp</Button>
                    </div>
                )}
                {error && (
                    <div className={styles.loadError} role="alert">
                        <div><h2>Hồ sơ doanh nghiệp</h2><p>{error}</p></div>
                        {requiresLogin && <Link className={ui.primaryLink} to={ROUTES.LOGIN}>Đăng nhập lại</Link>}
                        <Button variant="outline" onClick={retryCompany}>
                            Thử lại
                        </Button>
                    </div>
                )}
                {saved && (
                    <ProfileFeedback variant="success">
                        {saved}
                    </ProfileFeedback>
                )}
                {company && <CompanyRecords company={company} />}
            </>}
            {section === "Đội ngũ" && !loading && <div className={styles.stack}><CompanyTeam company={company} email={email} /></div>}
            {section === "Đội ngũ" && loading && <p role="status">Đang tải thông tin doanh nghiệp…</p>}
            {editing && section === "Doanh nghiệp" && (company || missing) && (
                <EditCompanyModal
                    company={company}
                    onClose={() => setEditing(false)}
                    onSaved={handleSaved}
                />
            )}
        </>
    );
}

export default CompanyProfile;
