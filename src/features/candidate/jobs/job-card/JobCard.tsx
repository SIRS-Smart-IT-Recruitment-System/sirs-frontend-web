import {
    ArrowUpRight,
    Bookmark,
    BriefcaseBusiness,
    CalendarDays,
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
    const position = [job.level, job.workType].filter(Boolean).join(" · ");
    const tags = [...new Set([job.category, ...(job.technologies ?? []), ...(job.niceToHaveSkills ?? [])])].filter(Boolean);
    const hasSalaryAmount = [job.salaryMax, job.salaryAmountMin, job.salaryAmountMax].some((amount) => (amount ?? 0) > 0);
    const currency = job.salaryCurrency ?? "VND";
    const salaryPeriod = hasSalaryAmount && job.salary !== "Thỏa thuận"
        ? currency === "VND" ? "VNĐ/tháng" : "/tháng"
        : "";

    return (
        <article className={styles.card}>
            <header className={styles.header}>
                <span className={styles.companyMark} aria-hidden="true">{job.initials}</span>
                <div className={styles.identity}>
                    <h3>{job.title}</h3>
                    <p>{job.company}</p>
                </div>
                <dl className={styles.salary}>
                    <dt>Mức lương</dt>
                    <dd>{job.salary}{salaryPeriod && <small> {salaryPeriod}</small>}</dd>
                </dl>
                {preview ? (
                    <span className={styles.bookmark} aria-hidden="true"><Bookmark size={17} /></span>
                ) : (
                    <button
                        type="button"
                        className={styles.bookmark}
                        aria-label={(saved ? "Bỏ lưu " : "Lưu ") + job.title}
                        aria-pressed={saved}
                        onClick={onToggleSaved}
                    >
                        <Bookmark size={17} aria-hidden="true" />
                    </button>
                )}
            </header>

            {(job.location || position) && (
                <ul className={styles.meta} aria-label="Thông tin vị trí">
                    {job.location && <li><MapPin size={15} aria-hidden="true" />{job.location}</li>}
                    {position && <li><BriefcaseBusiness size={15} aria-hidden="true" />{position}</li>}
                </ul>
            )}

            {suggestion && (
                <p className={styles.suggestion}><Sparkles size={16} aria-hidden="true" />{suggestion}</p>
            )}

            {tags.length > 0 && (
                <ul className={styles.tags} aria-label="Công nghệ và lĩnh vực">
                    {tags.map((tag) => <li key={tag}>{tag}</li>)}
                </ul>
            )}

            {job.interviewRounds && job.interviewRounds.length > 0 && (
                <div className={styles.pipeline}>
                    <strong>Quy trình phỏng vấn</strong>
                    <ol aria-label="Quy trình phỏng vấn">
                        {job.interviewRounds.map((round, index) => (
                            <li key={round}>
                                <span className={styles.roundIndex} aria-hidden="true">{index + 1}</span>
                                <span>{round}</span>
                            </li>
                        ))}
                    </ol>
                </div>
            )}

            <footer className={styles.footer}>
                {job.postedAt && job.postedAt !== "—" && (
                    <span className={styles.date}><CalendarDays size={15} aria-hidden="true" />{job.postedAt}</span>
                )}
                {preview ? (
                    <span className={styles.detailLink}>Xem chi tiết <ArrowUpRight size={16} aria-hidden="true" /></span>
                ) : (
                    <Link
                        className={styles.detailLink}
                        to={generatePath(ROUTES.CANDIDATE.JOB_DETAIL, { id: job.id })}
                        state={{ candidateJobSearch: search }}
                        aria-label={"Xem chi tiết " + job.title}
                    >
                        Xem chi tiết <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                )}
            </footer>
        </article>
    );
}

export default JobCard;
