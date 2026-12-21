import { ArrowRight } from "lucide-react";
import {
    CALENDAR_STATUS_LABELS,
    INTERVIEW_STATUS_LABELS,
    formatInterviewDate,
    formatInterviewTime,
    vietnamDateKey,
} from "../candidateInterviewSchedule";
import type { CandidateInterview } from "../../../../types/interviewTypes";
import styles from "./InterviewCard.module.css";

interface InterviewCardProps {
    interview: CandidateInterview;
    onSelect: () => void;
}

function InterviewCard({ interview, onSelect }: InterviewCardProps) {
    const dateKey = vietnamDateKey(interview.startsAt);
    const [, month, day] = dateKey.split("-");
    const rescheduled = interview.status === "rescheduled";

    return (
        <article className={styles.row}>
            <time
                className={styles.date}
                dateTime={dateKey}
                aria-label={formatInterviewDate(interview.startsAt)}
            >
                <span>{day}</span>
                <small>Tháng {Number(month)}</small>
            </time>
            <div className={styles.content}>
                <h3>{interview.position}</h3>
                <p>
                    {interview.company} · {interview.round}
                    {interview.status === "offer" && ` · ${INTERVIEW_STATUS_LABELS.offer}`}
                </p>
                <p className={styles.when}>
                    {rescheduled && "Giờ hẹn cũ · "}
                    <strong>{formatInterviewTime(interview)}</strong> · {interview.format}
                </p>
                {interview.calendarStatus && interview.status === "upcoming" && (
                    <p className={styles.when}>
                        Google Calendar · {CALENDAR_STATUS_LABELS[interview.calendarStatus]}
                    </p>
                )}
            </div>
            <button
                type="button"
                className={styles.action}
                aria-label={`Xem chi tiết: ${interview.position} tại ${interview.company} · ${interview.round}`}
                onClick={onSelect}
            >
                Xem chi tiết <ArrowRight size={16} aria-hidden="true" />
            </button>
        </article>
    );
}

export default InterviewCard;
