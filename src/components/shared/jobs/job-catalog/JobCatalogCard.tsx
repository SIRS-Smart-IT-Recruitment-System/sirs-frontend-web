import {
    Bookmark,
    BriefcaseBusiness,
    Building2,
    MapPin,
    Sparkles,
} from "lucide-react";
import { generatePath, Link } from "react-router-dom";
import { ROUTES } from "../../../../routers/routePaths";
import type { JobPreview } from "../../../../types/jobTypes";
import styles from "./JobCatalogCard.module.css";

function JobCatalogCard({
    job,
    saved,
    onSave,
    candidateDashboardSearch,
    suggestion,
}: {
    job: JobPreview;
    saved: boolean;
    onSave: () => void;
    candidateDashboardSearch?: string;
    suggestion?: string;
}) {
    const candidateView = candidateDashboardSearch !== undefined;
    const detail = generatePath(candidateView ? ROUTES.CANDIDATE.JOB_DETAIL : ROUTES.PUBLIC_JOB_DETAIL, { id: job.id });
    const detailState = candidateView ? { candidateDashboardSearch } : undefined;
    return (
        <article className={styles.card}>
            <div className={styles.cardTop}>
                <div className={styles.tags}>
                    <span>{job.category}</span>
                    <span>{job.postedAt}</span>
                </div>
                <div className={styles.salary}>
                    <strong>{job.salary}</strong>
                    <small>VNĐ / THÁNG</small>
                </div>
            </div>
            <div className={styles.jobIdentity}>
                <div
                    className={styles.initials}
                    aria-hidden="true"
                >
                    {job.initials}
                </div>
                <div>
                    <h3>
                        <Link to={detail} state={detailState}>{job.title}</Link>
                    </h3>
                    <div className={styles.meta}>
                        <span>
                            <Building2 size={14} /> {job.company}
                        </span>
                        <span>
                            <MapPin size={14} /> {job.location}
                        </span>
                        <span>
                            <BriefcaseBusiness size={14} /> {job.level} · {job.workType}
                        </span>
                    </div>
                </div>
            </div>
            <div className={styles.stack}>
                <small>Công nghệ cốt lõi</small>
                <ul>
                    {job.technologies?.map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>
            </div>
            {suggestion && <p className={styles.suggestion}><Sparkles size={16} aria-hidden="true" /> {suggestion}</p>}
            <div className={styles.cardBottom}>
                <p>{job.benefits.slice(0, 2).join(" · ")}</p>
                <div>
                    <button
                        type="button"
                        className={styles.bookmark}
                        onClick={onSave}
                        aria-pressed={saved}
                        aria-label={saved ? "Bỏ lưu " + job.title : "Lưu " + job.title}
                    >
                        <Bookmark size={20} />
                    </button>
                    <Link
                        to={detail}
                        state={detailState}
                        className={styles.primary}
                    >
                        Xem chi tiết
                    </Link>
                </div>
            </div>
        </article>
    );
}

export default JobCatalogCard;
