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
    suggestion?: string;
}

type JobCardActionProps = { preview: true; saved?: never; onToggleSaved?: never }
    | { preview?: false; saved: boolean; onToggleSaved: () => void };

function JobCard({
    job,
    saved,
    preview,
    suggestion,
    onToggleSaved,
}: JobCardProps & JobCardActionProps) {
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
                {preview ? <span className={styles.bookmarkPreview} aria-hidden="true"><Bookmark size={19} /></span> : <button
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
                </button>}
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
                {[...new Set([job.category, ...(job.technologies ?? []), ...(job.niceToHaveSkills ?? [])])].filter(Boolean).map((tag) => (
                    <li key={tag}>{tag}</li>
                ))}
            </ul>

            {Boolean(job.interviewRounds?.length) && (
                <div className={styles.pipeline}>
                    <strong>Quy trình phỏng vấn</strong>
                    <ol aria-label="Quy trình phỏng vấn">
                        {job.interviewRounds?.map((round, index) => (
                            <li key={round}><span aria-hidden="true">{index + 1}</span>{round}</li>
                        ))}
                    </ol>
                </div>
            )}

            <footer className={styles.footer}>
                <span>{job.postedAt}</span>
                {preview ? <span className={styles.detailLink}>Xem chi tiết <ArrowUpRight size={16} aria-hidden="true" /></span> : <Link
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
                </Link>}
            </footer>
        </article>
    );
}

export default JobCard;
