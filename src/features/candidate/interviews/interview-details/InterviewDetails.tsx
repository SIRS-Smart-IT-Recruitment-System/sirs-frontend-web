import { Info } from "lucide-react";
import { generatePath, Link } from "react-router-dom";
import Button from "../../../../components/common/button/Button";
import Modal from "../../../../components/common/modal/Modal";
import {
    INTERVIEW_STATUS_LABELS,
    formatInterviewDate,
    formatInterviewTime,
} from "../../../../constants/candidateActivityPreview";
import { ROUTES } from "../../../../routers/routePaths";
import type { CandidateInterview } from "../../../../types/interviewTypes";
import styles from "./InterviewDetails.module.css";

function InterviewDetails({
    interview,
    onClose,
}: {
    interview: CandidateInterview;
    onClose: () => void;
}) {
    return (
        <Modal
            isOpen
            onClose={onClose}
            title="Chi tiết buổi phỏng vấn"
            footer={
                <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                >
                    Đóng
                </Button>
            }
        >
            <div className={styles.details}>
                <h3>
                    {interview.company} · {interview.position}
                </h3>
                <dl>
                    <div>
                        <dt>Vòng phỏng vấn</dt>
                        <dd>{interview.round}</dd>
                    </div>
                    <div>
                        <dt>Trạng thái</dt>
                        <dd>{INTERVIEW_STATUS_LABELS[interview.status]}</dd>
                    </div>
                    <div>
                        <dt>Thời gian (GMT+07)</dt>
                        <dd>
                            {formatInterviewTime(interview)} ·{" "}
                            {formatInterviewDate(interview.startsAt)}
                        </dd>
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
                <p>
                    <strong>Ghi chú</strong>
                    <br />
                    {interview.notes}
                </p>
                {interview.preparation && (
                    <p>
                        <strong>Chuẩn bị</strong>
                        <br />
                        {interview.preparation}
                    </p>
                )}
                {interview.status === "upcoming" &&
                    (interview.meetingUrl ? (
                        <a
                            href={interview.meetingUrl}
                            target="_blank"
                            rel="noreferrer"
                        >
                            Mở liên kết Google Meet
                        </a>
                    ) : (
                        <p className={styles.meetingNotice}>
                            <Info size={17} /> Bản minh họa chưa có liên kết cuộc họp.
                        </p>
                    ))}
                <Link
                    to={generatePath(ROUTES.CANDIDATE.JOB_DETAIL, { id: interview.jobId })}
                >
                    Xem mô tả công việc
                </Link>
            </div>
        </Modal>
    );
}

export default InterviewDetails;
