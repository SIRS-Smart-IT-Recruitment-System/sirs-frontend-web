import {
    CalendarPlus,
    Clock3,
    FileText,
    Video,
} from "lucide-react";
import {
    formatInterviewDate,
    formatInterviewTime,
} from "../../../../constants/candidateActivityPreview";
import type { CandidateInterview } from "../../../../types/interviewTypes";
import styles from "./NextInterview.module.css";

interface NextInterviewProps {
    interview: CandidateInterview;
    onDetails: () => void;
    onDownload: () => void;
}

function NextInterview({ interview, onDetails, onDownload }: NextInterviewProps) {
    return (
        <section
            className={styles.hero}
            aria-labelledby="next-interview-heading"
        >
            <div>
                <span className={styles.heroBadge}>
                    <span /> Lịch phỏng vấn kế tiếp
                </span>
                <p className={styles.round}>{interview.round}</p>
                <h2 id="next-interview-heading">
                    {interview.position} — {interview.company}
                </h2>
                <p className={styles.heroTime}>
                    <Clock3 size={18} /> {formatInterviewTime(interview)} ·{" "}
                    {formatInterviewDate(interview.startsAt)}
                </p>
                <p className={styles.heroTime}>
                    <Video size={18} /> {interview.format}
                </p>
                <div
                    className={styles.heroPeople}
                    aria-label="Hội đồng phỏng vấn"
                >
                    {interview.panel.map(({ name, initials, role }) => (
                        <span key={name}>
                            <b aria-hidden="true">{initials}</b>
                            {name} · {role}
                        </span>
                    ))}
                </div>
            </div>
            <div className={styles.heroActions}>
                {interview.meetingUrl && (
                    <a
                        href={interview.meetingUrl}
                        target="_blank"
                        rel="noreferrer"
                    >
                        <Video size={18} /> Vào phòng Google Meet
                    </a>
                )}
                <button
                    type="button"
                    onClick={onDetails}
                >
                    <FileText size={18} /> Xem ghi chú & liên kết
                </button>
                <button
                    type="button"
                    onClick={onDownload}
                >
                    <CalendarPlus size={17} /> Tải lịch minh họa
                </button>
            </div>
        </section>
    );
}

export default NextInterview;
