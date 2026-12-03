import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { isAxiosError } from "axios";
import { Link } from "react-router-dom";
import { ROUTES } from "../../../../routers/routePaths";
import { ArrowUpRight, ChartNoAxesCombined, GitBranch } from "lucide-react";
import Button from "../../../../components/common/button/Button";

import {
    gitAnalysisService,
    type GitVerificationReport,
} from "../../../../services/gitAnalysisService";
import styles from "./ProfileStatistics.module.css";

const scoreDetails = [
    {
        field: "contributionScore",
        label: "Đóng góp",
        max: 35,
    },
    {
        field: "bestPracticeScore",
        label: "Thực hành kỹ thuật",
        max: 30,
    },
    {
        field: "consistencyScore",
        label: "Tính nhất quán",
        max: 20,
    },
    {
        field: "complexityScore",
        label: "Độ phức tạp",
        max: 15,
    },
] as const;

function getRecommendation(summaryJson: string) {
    try {
        const summary = JSON.parse(summaryJson);
        if (typeof summary?.recommendation === "string") {
            return summary.recommendation.trim();
        }
    } catch {
        // Một số báo cáo cũ không có phần nhận xét JSON.
    }
    return "";
}

interface ProfileStatisticsProps {
    candidateId: string;
}

function ProfileStatistics({ candidateId }: ProfileStatisticsProps) {
    const [report, setReport] = useState<GitVerificationReport | null>(null);
    const [message, setMessage] = useState("Đang tải báo cáo…");

    const [canRetry, setCanRetry] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        async function loadReport() {
            try {
                const status = await gitAnalysisService.getStatus(candidateId, controller.signal);
                if (controller.signal.aborted) return;

                const data = status?.report;
                if (data?.status === "COMPLETED") {
                    setReport(data);
                } else if (data?.status === "FAILED") {
                    setMessage("Lần đánh giá gần nhất chưa thành công.");
                } else if (data?.status === "PROCESSING" || data?.status === "PENDING") {
                    setMessage("Báo cáo đang được xử lý.");
                } else {
                    setMessage("Chưa có báo cáo đánh giá Git.");
                }
            } catch (cause) {
                if (controller.signal.aborted) return;
                const missing = isAxiosError(cause) && cause.response?.status === 404;
                setCanRetry(!missing);
                setMessage(
                    missing
                        ? "Chưa có báo cáo đánh giá Git."
                        : "Không tải được báo cáo đánh giá Git."
                );
            }
        }

        void loadReport();
        return () => controller.abort();
    }, [candidateId, attempt]);

    const score = report?.overallScore;
    const hasScore = typeof score === "number" && Number.isFinite(score);
    const recommendation = report && getRecommendation(report.summaryJson);

    return (
        <section
            className={styles.report}
            aria-labelledby="profile-report-heading"
        >
            <h2 id="profile-report-heading">
                <GitBranch
                    size={21}
                    aria-hidden="true"
                />
                Báo cáo đánh giá Git
            </h2>
            {report && (
                <div className={styles.reportBody}>
                    <article className={styles.summary}>
                        <h3>Nhận định tổng quan</h3>
                        <p>{recommendation || "Báo cáo chưa có nhận xét."}</p>
                    </article>
                    <article className={styles.total}>
                        <h3>Điểm Git tổng hợp</h3>
                        <div
                            className={styles.scoreRing}
                            style={
                                { "--score": (hasScore ? score : 0) + "%" } as CSSProperties
                            }
                        >
                            <strong>{hasScore ? score : "—"}</strong>
                            <small>/ 100 điểm</small>
                        </div>
                    </article>
                    <article className={styles.breakdown}>
                        <h3>Chỉ số năng lực</h3>
                        <dl className={styles.scores}>
                            {scoreDetails.map(({ field, label, max }) => {
                                const value = report[field];
                                return (
                                    <div key={label}>
                                        <dt>{label}</dt>
                                        <dd>
                                            {value ?? "—"} / {max}
                                        </dd>
                                        {typeof value === "number" &&
                                            Number.isFinite(value) && (
                                                <dd className={styles.track}>
                                                    <progress
                                                        aria-label={label}
                                                        value={value}
                                                        max={max}
                                                    />
                                                </dd>
                                            )}
                                    </div>
                                );
                            })}
                        </dl>
                    </article>
                </div>
            )}
            <footer className={styles.footer}>
                {!report && <p role="status">{message}</p>}
                {canRetry && (
                    <Button
                        variant="outline"
                        onClick={() => {
                            setCanRetry(false);
                            setMessage("Đang tải báo cáo…");
                            setAttempt((current) => current + 1);
                        }}
                    >
                        Tải lại báo cáo
                    </Button>
                )}
                <Link to={ROUTES.CANDIDATE.GIT_VERIFICATION}>
                    <ChartNoAxesCombined size={16} />
                    Xem đánh giá Git
                    <ArrowUpRight size={14} />
                </Link>
            </footer>
        </section>
    );
}

export default ProfileStatistics;
