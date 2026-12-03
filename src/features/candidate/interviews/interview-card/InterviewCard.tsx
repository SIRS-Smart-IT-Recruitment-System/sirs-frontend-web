import {
    Building2,
    CalendarPlus,
    FileText,
    Lightbulb,
    Video,
} from "lucide-react";
import {
    INTERVIEW_STATUS_LABELS,
    formatInterviewDate,
    formatInterviewTime,
} from "../../../../constants/candidateActivityPreview";
import type { CandidateInterview } from "../../../../types/interviewTypes";
import styles from "./InterviewCard.module.css";

interface InterviewCardProps {
    interview: CandidateInterview;
    onSelect: () => void;
    onDownload: () => void;
}

function InterviewCard({ interview, onSelect, onDownload }: InterviewCardProps) {
    const upcoming = interview.status === "upcoming";
    return (
        <article
            className={styles.card}
            data-status={interview.status}
        >
            <div className={styles.cardBody}>
                <div className={styles.cardHeading}>
                    <span className={styles.companyIcon}>
                        <Building2 size={24} />
                    </span>
                    <div>
                        <div>
                            <h2>{interview.company}</h2>
                            <span className={styles.status}>
                                {INTERVIEW_STATUS_LABELS[interview.status]}
                            </span>
                        </div>
                        <p>
                            {interview.round} · {interview.position}
                        </p>
                    </div>
                </div>
                <div className={styles.cardTime}>
                    <strong>{formatInterviewTime(interview)}</strong>
                    <p>
                        {formatInterviewDate(interview.startsAt)} · {interview.duration}{" "}
                        phút
                    </p>
                </div>
                {upcoming && (
                    <p className={styles.format}>
                        <Video size={16} /> {interview.format}
                    </p>
                )}
                <div className={styles.notes}>
                    <FileText size={18} />
                    <div>
                        <strong>Ghi chú buổi phỏng vấn</strong>
                        <p>{interview.notes}</p>
                    </div>
                </div>
                {interview.preparation && (
                    <div className={styles.preparation}>
                        <Lightbulb size={18} />
                        <div>
                            <strong>Gợi ý chuẩn bị</strong>
                            <p>{interview.preparation}</p>
                        </div>
                    </div>
                )}
            </div>
            <footer className={styles.cardFooter}>
                {upcoming && (
                    <button
                        type="button"
                        onClick={onDownload}
                    >
                        <CalendarPlus size={16} /> Tải lịch minh họa
                    </button>
                )}
                <button
                    type="button"
                    className={styles.primary}
                    onClick={onSelect}
                >
                    Chi tiết buổi hẹn
                </button>
            </footer>
        </article>
    );
}

export default InterviewCard;
