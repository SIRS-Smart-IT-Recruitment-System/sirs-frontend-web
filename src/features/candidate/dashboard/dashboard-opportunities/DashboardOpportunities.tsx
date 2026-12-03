import { ArrowUpRight, ClipboardList, Sparkles } from "lucide-react";
import { generatePath, Link } from "react-router-dom";
import {
    CANDIDATE_APPLICATIONS_PREVIEW,
} from "../../../../constants/candidateActivityPreview";
import { JOB_PREVIEW_ITEMS } from "../../../../constants/jobPreviewData";
import { ROUTES } from "../../../../routers/routePaths";
import type { JobPreview } from "../../../../types/jobTypes";
import styles from "./DashboardOpportunities.module.css";

const jobById = new Map(JOB_PREVIEW_ITEMS.map((job) => [job.id, job]));

function DashboardOpportunities({ jobs, recommendations, jobsLoading, jobsError }: {
    jobs: JobPreview[];
    recommendations: ReadonlyMap<string, string>;
    jobsLoading: boolean;
    jobsError: boolean;
}) {
    const recommendedJobs = jobs.filter((job) => recommendations.has(job.id)).slice(0, 3);
    return (
        <>
            <section
                className={styles.panel}
                aria-labelledby="applications-heading"
            >
                <div className={styles.panelHeader}>
                    <span className={styles.sectionIcon}>
                        <ClipboardList size={21} />
                    </span>
                    <div>
                        <h2 id="applications-heading">Tiến độ ứng tuyển</h2>
                        <p>Các vòng sàng lọc, phỏng vấn và đề nghị tuyển dụng.</p>
                    </div>
                </div>
                <ul className={styles.applications}>
                    {CANDIDATE_APPLICATIONS_PREVIEW.map((application) => {
                        const job = jobById.get(application.jobId);
                        if (!job) return null;
                        return (
                            <li
                                key={job.id}
                                className={styles.application}
                                data-tone={application.color}
                            >
                                <span
                                    className={styles.avatar}
                                    aria-hidden="true"
                                >
                                    {job.initials}
                                </span>
                                <div>
                                    <h3>{job.title}</h3>
                                    <p>
                                        {job.company} · {job.salary} VNĐ/tháng
                                    </p>
                                    <strong>{application.status}</strong>
                                </div>
                                <Link
                                    className={styles.rowAction}
                                    to={
                                        ROUTES.CANDIDATE.INTERVIEWS +
                                        "?id=" +
                                        application.interviewId
                                    }
                                >
                                    Chi tiết <ArrowUpRight size={15} />
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </section>

            <section
                className={styles.panel}
                aria-labelledby="recommendations-heading"
            >
                <div className={styles.panelHeader}>
                    <span className={styles.sectionIcon}>
                        <Sparkles size={21} />
                    </span>
                    <div>
                        <h2 id="recommendations-heading">Gợi ý việc làm phù hợp</h2>
                        <p>Vị trí IT để bạn tham khảo theo kỹ năng và định hướng.</p>
                    </div>
                    <Link
                        className={styles.panelLink}
                        to={{ pathname: ROUTES.CANDIDATE.JOBS, search: "?view=suggested" }}
                    >
                        Xem thêm gợi ý
                    </Link>
                </div>
                <div className={styles.recommendations}>
                    {!recommendedJobs.length && (
                        <p role="status">{jobsLoading ? "Đang tải việc làm…" : jobsError
                            ? "Không tải được danh sách việc làm."
                            : "Chưa có vị trí khớp kỹ năng GitHub của bạn."}</p>
                    )}
                    {recommendedJobs.map((job) => {
                        return (
                            <article
                                key={job.id}
                                className={styles.recommendation}
                            >
                                <div className={styles.jobHeading}>
                                    <span
                                        className={styles.avatar}
                                        aria-hidden="true"
                                    >
                                        {job.initials}
                                    </span>
                                    <div>
                                        <h3>{job.title}</h3>
                                        <p>
                                            {job.company} · {job.location}
                                        </p>
                                    </div>
                                </div>
                                <p className={styles.jobSalary}>
                                    {job.salary} {job.salaryMax > 0 && <small>VNĐ/tháng</small>}
                                </p>
                                <p className={styles.reason}>
                                    <Sparkles size={16} /> {recommendations.get(job.id)}
                                </p>
                                <div className={styles.tags}>
                                    {job.technologies?.map((technology) => (
                                        <span key={technology}>{technology}</span>
                                    ))}
                                </div>
                                <Link
                                    className={styles.solidAction}
                                    to={generatePath(ROUTES.CANDIDATE.JOB_DETAIL, {
                                        id: job.id,
                                    })}
                                >
                                    Xem tin & ứng tuyển
                                </Link>
                            </article>
                        );
                    })}
                </div>
            </section>
        </>
    );
}

export default DashboardOpportunities;
