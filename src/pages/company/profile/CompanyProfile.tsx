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
import { Spinner } from "../../../components/common";
import { useJobListings } from "../../../components/shared/jobs/useJobListings";
import { jobService } from "../../../services/jobService";
import { getCompanyProfile } from "../../../services/companyProfileService";
import type { CompanyProfileResponse } from "../../../types/authTypes";
import ProfileFeedback from "../../../components/shared/profile/profile-feedback/ProfileFeedback";
import styles from "./CompanyProfile.module.css";

type ProfileSection = "Tổng quan" | "Doanh nghiệp" | "Đội ngũ";

function CompanyProfile() {
    const [section, setSection] = useState<ProfileSection>("Tổng quan");
    const sections: ProfileSection[] = ["Tổng quan", "Doanh nghiệp", "Đội ngũ"];

    return (
        <div className={ui.page}>
            <nav className={ui.segmented} aria-label="Mục hồ sơ">
                {sections.map(label => (
                    <button key={label} aria-pressed={section === label} onClick={() => setSection(label)}>
                        {label}
                    </button>
                ))}
            </nav>
            <LiveCompanyProfile section={section} onSectionChange={setSection} />
        </div>
    );
}

function CompanyOverview({ company, email, onSectionChange }: {
    company: CompanyProfileResponse | null;
    email: string | null;
    onSectionChange: (section: ProfileSection) => void;
}) {
    const { jobs, loading, error, reload } = useJobListings(jobService.listCompanyJobs);
    const openJobs = jobs.filter((job) => job.status === "Đang mở");
    const skills = [...new Set(openJobs.flatMap((job) => job.technologies ?? []))];
    return <>
        <header className={ui.heading}>
            <div><h1>Hồ sơ nhà tuyển dụng</h1><p>Thông tin doanh nghiệp, thành viên và hoạt động tuyển dụng.</p></div>
            <div className={styles.sampleActions}>
                <Button variant="outline" onClick={() => onSectionChange("Đội ngũ")}><Users size={16} /> Đội ngũ</Button>
                <Link className={ui.primaryLink} to={ROUTES.RECRUITER.JOB_CREATE}><Plus size={16} /> Tạo tin mới</Link>
            </div>
        </header>
        <CompanyStatistics openJobs={loading || error ? "—" : openJobs.length} />
        <section className={styles.sampleHeader} aria-label="Hồ sơ doanh nghiệp">
            <Building2 size={32} aria-hidden="true" />
            <div>
                <small>Doanh nghiệp</small>
                <h2>{company?.companyName ?? "Hồ sơ doanh nghiệp"}</h2>
                {email && <p>{email}</p>}
                {company?.headquartersAddress && <p>{company.headquartersAddress}</p>}
                {skills.length > 0 && <div className={styles.specialties}>{skills.slice(0, 3).map((skill) => <span key={skill}>{skill}</span>)}</div>}
            </div>
            <Button variant="outline" onClick={() => onSectionChange("Doanh nghiệp")}>Xem hồ sơ doanh nghiệp</Button>
        </section>
        <p className={styles.previewNotice}>Chỉ số ứng tuyển, hiệu quả và lịch phỏng vấn là dữ liệu minh họa.</p>
        <div className={styles.columns}>
            <div className={styles.stack}>
                {loading ? <Spinner label="Đang tải tin tuyển dụng…" /> : error ? (
                    <div role="alert">
                        <p>Không tải được tin tuyển dụng.</p>
                        <Button type="button" variant="outline" onClick={reload}>Thử lại</Button>
                    </div>
                ) : <ActiveJobs jobs={openJobs} />}
                <RecruitmentExpertise skills={skills} />
                <RecruitmentActivity />
            </div>
            <aside className={styles.stack}>
                <section><h2>Đội ngũ tuyển dụng</h2><button className={ui.textButton} onClick={() => onSectionChange("Đội ngũ")}>Xem thành viên doanh nghiệp →</button></section>
                <RecruitmentTools />
                <InterviewSchedule />
            </aside>
        </div>
    </>;
}

function LiveCompanyProfile({ section, onSectionChange }: {
    section: ProfileSection;
    onSectionChange: (section: ProfileSection) => void;
}) {
    const email = localStorage.getItem("accountEmail");
    const [company, setCompany] = useState<CompanyProfileResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [requiresLogin, setRequiresLogin] = useState(false);
    const [editing, setEditing] = useState(false);
    const [saved, setSaved] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;
        getCompanyProfile()
            .then((data) => {
                if (active) setCompany(data);
            })
            .catch((err) => {
                if (!active) return;
                const status = isAxiosError(err) ? err.response?.status : undefined;
                setRequiresLogin(status === 401);
                switch (status) {
                    case 401: setError("Phiên đăng nhập không được chấp nhận. Vui lòng đăng nhập lại để xem hồ sơ."); break;
                    case 403: setError("Tài khoản hiện tại chưa có quyền xem hồ sơ doanh nghiệp."); break;
                    case 404: setError("Chưa tìm thấy hồ sơ doanh nghiệp cho tài khoản này."); break;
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
        setError("");
        setEditing(false);
        setSaved(true);
    }

    if (section === "Tổng quan") {
        return <CompanyOverview company={company} email={email} onSectionChange={onSectionChange} />;
    }

    return (
        <>
            <header className={ui.heading}><h1>{section === "Doanh nghiệp" ? "Hồ sơ doanh nghiệp" : "Đội ngũ tuyển dụng"}</h1></header>
            {section === "Doanh nghiệp" && <>
                <CompanyProfileSummary
                    company={company}
                    email={email}
                    loading={loading}
                    canEdit={!loading && !requiresLogin}
                    onEdit={() => {
                        setSaved(false);
                        setEditing(true);
                    }}
                />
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
                        Đã cập nhật hồ sơ doanh nghiệp.
                    </ProfileFeedback>
                )}
                {company && <CompanyRecords company={company} />}
            </>}
            {section === "Đội ngũ" && !loading && <div className={styles.stack}><CompanyTeam company={company} email={email} /></div>}
            {section === "Đội ngũ" && loading && <p role="status">Đang tải thông tin doanh nghiệp…</p>}
            {editing && (company || !requiresLogin) && (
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
