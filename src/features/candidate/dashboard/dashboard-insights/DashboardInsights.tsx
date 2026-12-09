import {
    BriefcaseBusiness,
    CalendarDays,
    ChartNoAxesCombined,
    Clock3,
    Lightbulb,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
    CANDIDATE_INTERVIEWS_PREVIEW,
    formatInterviewDate,
    formatInterviewTime,
} from "../../../../constants/candidateActivityPreview";
import { ROUTES } from "../../../../routers/routePaths";
import type { CandidateProfileResponse } from "../../../../types/authTypes";
import type { JobPreview } from "../../../../types/jobTypes";
import styles from "./DashboardInsights.module.css";

const nextInterview = CANDIDATE_INTERVIEWS_PREVIEW.find(
    (interview) => interview.status === "upcoming"
);
interface DashboardInsightsProps {
    profile: CandidateProfileResponse | null;
    avatarUrl?: string;
    loading: boolean;
    jobs: JobPreview[];
}

function DashboardInsights({ profile, avatarUrl, loading, jobs }: DashboardInsightsProps) {
    const seniorJobs = jobs.filter((job) => (job.level === "Senior" || job.level === "Lead") && job.salaryMax > 0);
    const seniorLow = Math.min(...seniorJobs.map((job) => job.salaryMin || job.salaryMax));
    const seniorHigh = Math.max(...seniorJobs.map((job) => job.salaryMax));
    const values = [
        profile?.name?.trim(),
        profile?.bio?.trim(),
        profile?.phoneNumber?.trim(),
        profile?.cvUrl?.trim(),
        avatarUrl,
        profile?.jobStatus,
    ];
    const completion = Math.round((values.filter(Boolean).length / values.length) * 100);
    const profileStatus =
        completion >= 90 ? "Rất tốt" : completion >= 60 ? "Khá đầy đủ" : "Cần bổ sung";

    return (
        <aside
            className={styles.stack}
            aria-label="Hồ sơ và lịch phỏng vấn"
        >
            {nextInterview && (
                <section className={styles.panel}>
                    <span className={styles.upcoming}>
                        <span /> Lịch phỏng vấn kế tiếp
                    </span>
                    <h2 className={styles.nextCompany}>{nextInterview.company}</h2>
                    <p className={styles.nextPosition}>{nextInterview.position}</p>
                    <p className={styles.nextTime}>
                        <Clock3 size={17} /> {formatInterviewTime(nextInterview)} ·{" "}
                        {formatInterviewDate(nextInterview.startsAt)}
                    </p>
                    <div className={styles.people}>
                        <h3>Hội đồng phỏng vấn</h3>
                        {nextInterview.panel.map((person) => (
                            <div key={person.name}>
                                <span aria-hidden="true">{person.initials}</span>
                                <div>
                                    <strong>{person.name}</strong>
                                    <small>{person.role}</small>
                                </div>
                            </div>
                        ))}
                    </div>
                    <Link
                        className={styles.solidAction}
                        to={ROUTES.CANDIDATE.INTERVIEWS + "?id=" + nextInterview.id}
                    >
                        <CalendarDays size={17} /> Xem buổi phỏng vấn
                    </Link>
                </section>
            )}

            <section
                className={styles.panel}
                aria-labelledby="completion-heading"
            >
                <div className={styles.compHeading}>
                    <h2 id="completion-heading">Mức độ hoàn thiện hồ sơ</h2>
                    {profile && <span>{profileStatus}</span>}
                </div>
                {profile ? (
                    <div className={styles.progress}>
                        <div className={styles.ring}>
                            <svg
                                viewBox="0 0 72 72"
                                aria-hidden="true"
                            >
                                <circle
                                    cx="36"
                                    cy="36"
                                    r="30"
                                />
                                <circle
                                    cx="36"
                                    cy="36"
                                    r="30"
                                    pathLength="100"
                                    strokeDasharray={completion + " 100"}
                                />
                            </svg>
                            <strong>{completion}%</strong>
                        </div>
                        <p>
                            {completion >= 90
                                ? "Hồ sơ của bạn đã có hầu hết thông tin cần thiết."
                                : "Thêm thông tin cá nhân, CV và trạng thái tìm việc để hồ sơ đầy đủ hơn."}
                        </p>
                    </div>
                ) : (
                    <p className={styles.nextPosition}>
                        {loading
                            ? "Đang tải hồ sơ…"
                            : "Chưa có thông tin hoàn thiện hồ sơ."}
                    </p>
                )}
                <div className={styles.profileTip}>
                    <Lightbulb size={18} />
                    <div>
                        <strong>Củng cố hồ sơ kỹ thuật</strong>
                        <p>Chọn những repo tiêu biểu để đánh giá kỹ năng lập trình.</p>
                        <Link to={ROUTES.CANDIDATE.GIT_VERIFICATION}>Mở đánh giá Git</Link>
                    </div>
                </div>
            </section>

            <section className={styles.panel}>
                <div className={styles.panelHeader}>
                    <span className={styles.sectionIcon}>
                        <ChartNoAxesCombined size={19} />
                    </span>
                    <div>
                        <h2>Mức lương tham khảo</h2>
                        <p>Dựa trên tin tuyển dụng đang mở</p>
                    </div>
                </div>
                <p className={styles.marketSalary}>
                    {seniorJobs.length ? <>{seniorLow}–{seniorHigh} triệu <small>VNĐ/tháng</small></> : "Chưa có dữ liệu"}
                </p>
                <p className={styles.nextPosition}>
                    Các vị trí Senior và Lead trong danh sách việc làm.
                </p>
                <Link
                    className={styles.panelLink}
                    to={ROUTES.CANDIDATE.JOBS}
                >
                    <BriefcaseBusiness size={16} /> Khám phá việc làm IT
                </Link>
            </section>
        </aside>
    );
}

export default DashboardInsights;
