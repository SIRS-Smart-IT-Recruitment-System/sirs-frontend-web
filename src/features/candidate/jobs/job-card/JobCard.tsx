import {
    ArrowUpRight,
    Bookmark,
    BriefcaseBusiness,
    MapPin,
    Sparkles,
} from "lucide-react";
import { generatePath, Link, useLocation } from "react-router-dom";
import { ROUTES } from "../../../../routers/routePaths";
import type { JobPreview } from "../../../../types/jobTypes";
import styles from "./JobCard.module.css";

interface JobCardProps {
    job: JobPreview;
    saved: boolean;
    suggestion?: string;
    onToggleSaved: () => void;
}

function JobCard({
    job,
    saved,
    suggestion,
    onToggleSaved,
}: JobCardProps) {
    const { search } = useLocation();
    const detailPath = generatePath(ROUTES.CANDIDATE.JOB_DETAIL, { id: job.id });

    return (
        <article className={styles.card}>
            <div className={styles.header}>
                <span
                    className={styles.companyMark}
                    aria-hidden="true"
                >
                    {job.initials}
                </span>
                <div className={styles.identity}>
                    <h3>{job.title}</h3>
                    <p>{job.company}</p>
                </div>
                <button
                    type="button"
                    className={styles.bookmark}
                    aria-label={(saved ? "Bỏ lưu " : "Lưu ") + job.title}
                    aria-pressed={saved}
                    onClick={onToggleSaved}
                >
                    <Bookmark
                        size={19}
                        aria-hidden="true"
                    />
                </button>
            </div>

            <p className={styles.salary}>
                {job.salary} {job.salaryMax > 0 && <small>VNĐ/tháng</small>}
            </p>
            <div className={styles.meta}>
                <span>
                    <MapPin
                        size={15}
                        aria-hidden="true"
                    />{" "}
                    {job.location}
                </span>
                <span>
                    <BriefcaseBusiness
                        size={15}
                        aria-hidden="true"
                    />{" "}
                    {job.level} · {job.workType}
                </span>
            </div>

            {suggestion && (
                <p className={styles.suggestion}>
                    <Sparkles
                        size={16}
                        aria-hidden="true"
                    />{" "}
                    {suggestion}
                </p>
            )}

            <ul
                className={styles.tags}
                aria-label="Công nghệ và lĩnh vực"
            >
                {[job.category, ...(job.technologies ?? [])].map((tag) => (
                    <li key={tag}>{tag}</li>
                ))}
            </ul>

            <footer className={styles.footer}>
                <span>{job.postedAt}</span>
                <Link
                    className={styles.detailLink}
                    to={detailPath}
                    state={{ candidateJobSearch: search }}
                    aria-label={"Xem chi tiết " + job.title}
                >
                    Xem chi tiết{" "}
                    <ArrowUpRight
                        size={16}
                        aria-hidden="true"
                    />
                </Link>
            </footer>
        </article>
    );
}

export default JobCard;
