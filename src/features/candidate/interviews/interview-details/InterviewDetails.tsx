import { CalendarPlus, ExternalLink, Info } from "lucide-react";
import { generatePath, Link } from "react-router-dom";
import Button from "../../../../components/common/button/Button";
import Modal from "../../../../components/common/modal/Modal";
import {
    CALENDAR_STATUS_LABELS,
    INTERVIEW_STATUS_LABELS,
    formatInterviewDate,
    formatInterviewTime,
} from "../candidateInterviewSchedule";
import { ROUTES } from "../../../../routers/routePaths";
import type { CandidateInterview } from "../../../../types/interviewTypes";
import styles from "./InterviewDetails.module.css";

function InterviewDetails({
    interview,
    onClose,
    onDownload,
}: {
    interview: CandidateInterview;
    onClose: () => void;
    onDownload: () => void;
}) {
    const upcoming = interview.status === "upcoming";

    return (
        <Modal
            isOpen
            onClose={onClose}
            title="Chi tiết buổi phỏng vấn"
            footer={upcoming ? (
                <Button type="button" onClick={onDownload}>
                    <CalendarPlus size={17} aria-hidden="true" /> Tải lịch (.ics)
                </Button>
            ) : (
                <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                >
                    Đóng
                </Button>
            )}
        >
            <div className={styles.details}>
                <div>
                    <h3>{interview.position}</h3>
                    <p className={styles.company}>{interview.company}</p>
                </div>
                <dl>
                    <div>
                        <dt>{interview.status === "rescheduled" ? "Lịch cũ (GMT+7)" : "Thời gian (GMT+7)"}</dt>
                        <dd>
                            {formatInterviewTime(interview)} ·{" "}
                            {formatInterviewDate(interview.startsAt)}
                        </dd>
                    </div>
                    <div>
                        <dt>Trạng thái</dt>
                        <dd>{INTERVIEW_STATUS_LABELS[interview.status]}</dd>
                    </div>
                    {interview.calendarStatus && (
                        <div>
                            <dt>Google Calendar</dt>
                            <dd role="status">{CALENDAR_STATUS_LABELS[interview.calendarStatus]}</dd>
                        </div>
                    )}
                    <div>
                        <dt>Vòng phỏng vấn</dt>
                        <dd>{interview.round}</dd>
                    </div>
                    <div>
                        <dt>Hình thức</dt>
                        <dd>{interview.format}</dd>
                    </div>
                    {interview.panel.length > 0 && (
                        <div>
                            <dt>Hội đồng</dt>
                            <dd>{interview.panel.map(({ name }) => name).join(", ")}</dd>
                        </div>
                    )}
                </dl>
                {upcoming &&
                    (interview.meetingUrl ? (
                        <a
                            href={interview.meetingUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={styles.meetingLink}
                        >
                            Mở liên kết Google Meet <ExternalLink size={16} aria-hidden="true" />
                        </a>
                    ) : (
                        <p className={styles.meetingNotice}>
                            <Info size={17} aria-hidden="true" /> Chưa có liên kết cuộc họp.
                        </p>
                    ))}
                <div className={styles.notes}>
                    <p>
                        <strong>Ghi chú</strong><br />
                        {interview.notes}
                    </p>
                    {interview.preparation && (
                        <p>
                            <strong>Chuẩn bị</strong><br />
                            {interview.preparation}
                        </p>
                    )}
                </div>
                <Link
                    to={generatePath(ROUTES.CANDIDATE.JOB_DETAIL, { id: interview.jobId })}
                    className={styles.jobLink}
                >
                    Xem mô tả công việc
                </Link>
            </div>
        </Modal>
    );
}

export default InterviewDetails;
