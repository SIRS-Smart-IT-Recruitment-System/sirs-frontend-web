import { useEffect, useState } from "react";
import { isAxiosError } from "axios";

import { Building2, Plus, Users } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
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
import { ensureRecruiterProfileForPosting } from "../../../services/recruiterProfileService";
import { apiErrorMessage } from "../../../services/api";
import type { CompanyProfileResponse } from "../../../types/authTypes";
import ProfileFeedback from "../../../components/shared/profile/profile-feedback/ProfileFeedback";
import styles from "./CompanyProfile.module.css";
import RecruiterContact from "../../../features/company/profile/recruiter-contact/RecruiterContact";

type ProfileSection = "Tổng quan" | "Cá nhân" | "Doanh nghiệp" | "Đội ngũ";

function CompanyProfile() {
    const { state, key } = useLocation();
    return <CompanyProfileContent key={key} initialSection={state?.profileSection} warning={state?.enrollmentWarning} />;
}

function CompanyProfileContent({ initialSection, warning }: { initialSection?: unknown; warning?: unknown }) {
    const [section, setSection] = useState<ProfileSection>(
        initialSection === "Đội ngũ" || initialSection === "Doanh nghiệp" ? initialSection : "Tổng quan"
    );
    const [setupWarning, setSetupWarning] = useState(typeof warning === "string" ? warning : "");
    const sections: ProfileSection[] = ["Tổng quan", "Cá nhân", "Doanh nghiệp", "Đội ngũ"];

    return (
        <div className={ui.page}>
            <nav className={ui.segmented} aria-label="Mục hồ sơ">
                {sections.map(label => (
                    <button key={label} type="button" aria-pressed={section === label} onClick={() => { setSetupWarning(""); setSection(label); }}>
                        {label}
                    </button>
                ))}
            </nav>
            {setupWarning && <ProfileFeedback variant="error">
                {setupWarning}{" "}<button type="button" className={ui.textButton} onClick={() => setSetupWarning("")}>Đóng thông báo</button>
            </ProfileFeedback>}
            {section === "Cá nhân" ? <RecruiterContact /> : <LiveCompanyProfile section={section} onSectionChange={setSection} />}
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
    section: Exclude<ProfileSection, "Cá nhân">;
    onSectionChange: (section: ProfileSection) => void;
}) {
    const email = localStorage.getItem("accountEmail");
    const [company, setCompany] = useState<CompanyProfileResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [requiresLogin, setRequiresLogin] = useState(false);
    const [editing, setEditing] = useState(false);
    const [saved, setSaved] = useState("");
    const [linkError, setLinkError] = useState("");
    const [missing, setMissing] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        const { signal } = controller;
        getCompanyProfile(signal)
            .then((data) => {
                if (!signal.aborted) {
                    setCompany(data);
                    setMissing(!data);
                }
            })
            .catch((err) => {
                if (signal.aborted) return;
                const status = isAxiosError(err) ? err.response?.status : undefined;
                setRequiresLogin(status === 401);
                switch (status) {
                    case 401: setError("Phiên đăng nhập không được chấp nhận. Vui lòng đăng nhập lại để xem hồ sơ."); break;
                    case 403: setError("Tài khoản hiện tại chưa có quyền xem hồ sơ doanh nghiệp."); break;
                    default: setError(apiErrorMessage(err, "Không tải được hồ sơ doanh nghiệp. Hãy thử lại."));
                }
            })
            .finally(() => {
                if (!signal.aborted) setLoading(false);
            });
        return () => controller.abort();
    }, [attempt]);

    function retryCompany() {
        setLoading(true);
        setError("");
        setRequiresLogin(false);
        setMissing(false);
        setAttempt((previous) => previous + 1);
    }

    function handleSaved(updated: CompanyProfileResponse) {
        const wasMissing = !company;
        setCompany(updated);
        setSaved(wasMissing ? "Đã tạo hồ sơ doanh nghiệp." : "Đã cập nhật hồ sơ doanh nghiệp.");
        setMissing(false);
        setError("");
        setEditing(false);
        setLinkError("");
        if (wasMissing) {
            void ensureRecruiterProfileForPosting(updated.companyId).then(() => {
                setSaved("Đã tạo hồ sơ doanh nghiệp và liên kết tài khoản tuyển dụng.");
            }).catch((error: unknown) => {
                setLinkError(apiErrorMessage(error, "Chưa liên kết được tài khoản tuyển dụng."));
            });
        }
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
                    canEdit={missing}
                    onEdit={() => {
                        setSaved("");
                        setEditing(true);
                    }}
                />
                {missing && (
                    <div className={ui.quick}>
                        <p>Tài khoản của bạn chưa có hồ sơ doanh nghiệp.</p>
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
                {linkError && <ProfileFeedback variant="error">
                    {linkError}{" "}<button type="button" className={ui.textButton} onClick={() => onSectionChange("Đội ngũ")}>Mở mục Đội ngũ</button>
                </ProfileFeedback>}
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
