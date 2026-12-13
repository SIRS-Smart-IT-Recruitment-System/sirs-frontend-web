import type { GitVerificationReport } from "../../../../../services/gitAnalysisService";
import styles from "./ReportScorecard.module.css";

interface ReportScorecardProps {
    report: GitVerificationReport;
    isLegacyReport: boolean;
    evaluatedRepoCount: number;
}

function ReportScorecard({
    report,
    isLegacyReport,
    evaluatedRepoCount,
}: ReportScorecardProps) {
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset =
        circumference - (report.overallScore / 100) * circumference;

    return (
        <div className={styles.scorecardHeroCard}>
            <div className={styles.gaugeCircleWrap}>
                <svg
                    width="140"
                    height="140"
                    viewBox="0 0 140 140"
                    style={{ transform: "rotate(-90deg)" }}
                >
                    <circle
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke="rgba(255,255,255,0.12)"
                        strokeWidth="10"
                    />
                    <circle
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="none"
                        stroke="var(--color-primary-soft)"
                        strokeWidth="10"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        style={{
                            transition:
                                "stroke-dashoffset 1.5s ease-out",
                        }}
                    />
                </svg>
                <div className={styles.gaugeCenterText}>
                    <span className={styles.gaugeScoreVal}>
                        {report.overallScore}
                    </span>
                    <span className={styles.gaugeScoreMax}>
                        THANG ĐIỂM 100
                    </span>
                </div>
            </div>

            <div>
                <div className={styles.statusBadge}>
                    {isLegacyReport ? "Báo cáo theo cách chấm cũ" : "Đã phân tích"}
                </div>
                <h2 className={styles.scorecardTitle}>
                    Chỉ số Năng lực Kỹ thuật Git
                </h2>
                <p className={styles.scorecardDescription}>
                    Điểm tổng hợp từ dữ liệu đóng góp, quy chuẩn dự án, hoạt động
                    và quy mô repository.
                </p>
            </div>

            <div
                style={{
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: 14,
                    padding: 18,
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                }}
            >
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 13,
                    }}
                >
                    <span style={{ color: "var(--color-text-on-dark-muted)" }}>
                        Dự án chấm:
                    </span>
                    <strong style={{ color: "white" }}>
                        {evaluatedRepoCount} repo
                    </strong>
                </div>
            </div>
        </div>
    );
}

export default ReportScorecard;
