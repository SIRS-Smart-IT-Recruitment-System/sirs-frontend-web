import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
    BadgeCheck,
    CalendarDays,
    Eye,
    FileText,
    GitFork,
    Send,
    Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
    CANDIDATE_APPLICATIONS_PREVIEW,
    CANDIDATE_INTERVIEWS_PREVIEW,
} from "../../../../constants/candidateActivityPreview";
import { ROUTES } from "../../../../routers/routePaths";
import { gitAnalysisService } from "../../../../services/gitAnalysisService";
import styles from "./DashboardOverview.module.css";

const upcoming = CANDIDATE_INTERVIEWS_PREVIEW.filter(
    (interview) => interview.status === "upcoming"
);

interface DashboardOverviewProps {
    name?: string;
    candidateId?: string;
}

function DashboardOverview({ name, candidateId }: DashboardOverviewProps) {
    return (
        <>
            <section
                className={styles.welcome}
                aria-labelledby="dashboard-heading"
            >
                <div>
                    <span className={styles.kicker}>
                        <Sparkles size={14} /> Tổng quan ứng viên
                    </span>
                    <h1 id="dashboard-heading">
                        {name ? "Xin chào, " + name + "!" : "Chào mừng bạn!"}
                    </h1>
                    <p>
                        Theo dõi tiến độ ứng tuyển, chuẩn bị cho lịch phỏng vấn và tìm cơ
                        hội việc làm IT tiếp theo.
                    </p>
                    <small>
                        Việc làm và hoạt động tuyển dụng đang dùng dữ liệu minh họa.
                    </small>
                </div>
                <div className={styles.quickActions}>
                    <Link to={ROUTES.CANDIDATE.PROFILE + "#cv"}>
                        <FileText size={17} /> Cập nhật CV
                    </Link>
                    <Link to={ROUTES.CANDIDATE.GIT_VERIFICATION}>
                        <GitFork size={17} /> Đánh giá GitHub
                    </Link>
                </div>
            </section>

            <div
                className={styles.stats}
                aria-label="Thống kê ứng viên"
            >
                <DashboardStat
                    icon={<Send size={18} />}
                    label="Việc làm đã nộp"
                    value={CANDIDATE_APPLICATIONS_PREVIEW.length}
                    caption="Hồ sơ trong bản minh họa"
                    tone="blue"
                />
                <DashboardStat
                    icon={<CalendarDays size={19} />}
                    label="Lịch phỏng vấn"
                    value={upcoming.length}
                    caption={
                        upcoming[0] ? "Gần nhất · " + upcoming[0].company : "Chưa có lịch"
                    }
                    tone="cyan"
                    to={ROUTES.CANDIDATE.INTERVIEWS}
                />
                <GitScore
                    key={candidateId}
                    candidateId={candidateId}
                />
                <DashboardStat
                    icon={<Eye size={19} />}
                    label="Lượt xem hồ sơ"
                    value={28}
                    caption="Trong 30 ngày · Minh họa"
                    tone="violet"
                />
            </div>
        </>
    );
}

interface DashboardStatProps {
    icon: ReactNode;
    label: string;
    value: ReactNode;
    caption: string;
    tone: string;
    to?: string;
}

function DashboardStat({
    icon,
    label,
    value,
    caption,
    tone,
    to,
}: DashboardStatProps) {
    const content = (
        <>
            <div>
                <h2>{label}</h2>
                <span className={styles.statIcon}>{icon}</span>
            </div>
            <strong>{value}</strong>
            <p>{caption}</p>
        </>
    );
    if (to)
        return (
            <Link
                className={styles.stat}
                data-tone={tone}
                to={to}
            >
                {content}
            </Link>
        );
    return (
        <div
            className={styles.stat}
            data-tone={tone}
        >
            {content}
        </div>
    );
}

function GitScore({ candidateId }: { candidateId?: string }) {
    const [score, setScore] = useState<number | null>(null);
    useEffect(() => {
        if (!candidateId) return;
        let active = true;
        gitAnalysisService
            .getStatus(candidateId)
            .then(({ report }) => {
                if (
                    active &&
                    report?.status === "COMPLETED" &&
                    Number.isFinite(report.overallScore)
                ) {
                    setScore(report.overallScore);
                }
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [candidateId]);

    return (
        <DashboardStat
            icon={<BadgeCheck size={19} />}
            label="Điểm năng lực Git"
            value={
                score === null ? (
                    "—"
                ) : (
                    <>
                        {score}
                        <small>/100</small>
                    </>
                )
            }
            caption={
                score === null ? "Chưa có điểm để hiển thị" : "Kết quả đánh giá mới nhất"
            }
            tone="green"
            to={ROUTES.CANDIDATE.GIT_VERIFICATION}
        />
    );
}

export default DashboardOverview;
