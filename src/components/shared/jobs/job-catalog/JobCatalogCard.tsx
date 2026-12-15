import {
    ArrowRight,
    Bookmark,
    BriefcaseBusiness,
    ChartNoAxesColumn,
    MapPin,
    Sparkles,
    Wallet,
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
    const benefits = job.benefits.slice(0, 2).join(" · ");
    const saveLabel = saved ? "Bỏ lưu" : "Lưu việc";
    const posted = job.postedAt !== "—" && job.postedAt;

    return (
        <article className={styles.card}>
            <header className={styles.heading}>
                <div className={styles.identity}>
                    <span className={styles.initials} aria-hidden="true">{job.initials}</span>
                    <div>
                        <h3><Link to={detail} state={detailState}>{job.title}</Link></h3>
                        <p className={styles.company}>
                            {job.company}
                            {job.category && <span>{job.category}</span>}
                        </p>
                    </div>
                </div>
                <div className={styles.offer}>
                    <strong>
                        <Wallet size={18} aria-hidden="true" />
                        <span>{job.salary}{/\d/.test(job.salary) && <small> / tháng</small>}</span>
                    </strong>
                    {posted && <span>{/^\d/.test(posted) && "Đăng ngày "}{posted}</span>}
                </div>
            </header>

            {(job.location || job.level || job.workType) && (
                <ul className={styles.meta} aria-label="Thông tin công việc">
                    {job.location && <li><MapPin size={16} aria-hidden="true" />{job.location}</li>}
                    {job.level && <li><ChartNoAxesColumn size={16} aria-hidden="true" />{job.level}</li>}
                    {job.workType && <li><BriefcaseBusiness size={16} aria-hidden="true" />{job.workType}</li>}
                </ul>
            )}
            {benefits && <p className={styles.benefits}>{benefits}</p>}
            {suggestion && <p className={styles.suggestion}><Sparkles size={16} aria-hidden="true" />{suggestion}</p>}

            <div className={styles.footer}>
                {!!job.technologies?.length && (
                    <ul className={styles.skills} aria-label="Công nghệ cốt lõi">
                        {job.technologies.map(item => <li key={item}>{item}</li>)}
                    </ul>
                )}
                <div className={styles.actions}>
                    <button
                        type="button"
                        className={styles.bookmark}
                        onClick={onSave}
                        aria-pressed={saved}
                        aria-label={saveLabel + " " + job.title}
                        title={saveLabel}
                    >
                        <Bookmark size={19} aria-hidden="true" fill={saved ? "currentColor" : "none"} />
                    </button>
                    <Link to={detail} state={detailState} className={styles.primary} aria-label={"Xem chi tiết " + job.title}>
                        Xem chi tiết <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                </div>
            </div>
        </article>
    );
}

export default JobCatalogCard;
