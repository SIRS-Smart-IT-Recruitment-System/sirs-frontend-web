import {
    Clock,
    Layers,
    ShieldCheck,
    TrendingUp,
} from "lucide-react";
import type { GitVerificationReport } from "../../../../../services/gitAnalysisService";
import styles from "./ReportMetrics.module.css";

function ReportMetrics({ report }: { report: GitVerificationReport }) {
    return (
        <div className={styles.metrics4Grid}>
            <div className={styles.metricCardItem}>
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >
                    <span
                        style={{
                            fontSize: 13,
                            fontWeight: 700,
                            color: "var(--color-text-muted)",
                            textTransform: "uppercase",
                        }}
                    >
                        1. Đóng góp thực tế
                    </span>
                    <TrendingUp size={18} color="var(--color-primary)" />
                </div>
                <div
                    style={{
                        display: "flex",
                        alignItems: "baseline",
                        gap: 6,
                        margin: "6px 0",
                    }}
                >
                    <span className={styles.metricScore}>
                        {report.contributionScore}
                    </span>
                    <span style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
                        / 35 đ
                    </span>
                </div>
                <div
                    style={{
                        height: 6,
                        background: "var(--color-background-accent)",
                        borderRadius: 999,
                        overflow: "hidden",
                    }}
                >
                    <div
                        style={{
                            height: "100%",
                            width: `${(report.contributionScore / 35) * 100}%`,
                            background: "var(--color-primary)",
                            borderRadius: 999,
                        }}
                    />
                </div>
                <p
                    style={{
                        fontSize: 12,
                        color: "var(--color-text-muted)",
                        margin: 0,
                    }}
                >
                    Tỷ lệ commits cá nhân thực tế bạn trực tiếp tạo ra trong
                    repository.
                </p>
            </div>

            <div className={styles.metricCardItem}>
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >
                    <span
                        style={{
                            fontSize: 13,
                            fontWeight: 700,
                            color: "var(--color-text-muted)",
                            textTransform: "uppercase",
                        }}
                    >
                        2. Chuẩn Best Practices
                    </span>
                    <ShieldCheck size={18} color="var(--color-success)" />
                </div>
                <div
                    style={{
                        display: "flex",
                        alignItems: "baseline",
                        gap: 6,
                        margin: "6px 0",
                    }}
                >
                    <span className={styles.metricScore}>
                        {report.bestPracticeScore}
                    </span>
                    <span style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
                        / 30 đ
                    </span>
                </div>
                <div
                    style={{
                        height: 6,
                        background: "var(--color-background-accent)",
                        borderRadius: 999,
                        overflow: "hidden",
                    }}
                >
                    <div
                        style={{
                            height: "100%",
                            width: `${(report.bestPracticeScore / 30) * 100}%`,
                            background: "var(--color-success)",
                            borderRadius: 999,
                        }}
                    />
                </div>
                <p
                    style={{
                        fontSize: 12,
                        color: "var(--color-text-muted)",
                        margin: 0,
                    }}
                >
                    README hướng dẫn, bộ Unit Test, CI/CD pipeline và
                    Conventional Commits.
                </p>
            </div>

            <div className={styles.metricCardItem}>
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >
                    <span
                        style={{
                            fontSize: 13,
                            fontWeight: 700,
                            color: "var(--color-text-muted)",
                            textTransform: "uppercase",
                        }}
                    >
                        3. Kỷ luật & Đều đặn
                    </span>
                    <Clock size={18} color="var(--color-warning)" />
                </div>
                <div
                    style={{
                        display: "flex",
                        alignItems: "baseline",
                        gap: 6,
                        margin: "6px 0",
                    }}
                >
                    <span className={styles.metricScore}>
                        {report.consistencyScore}
                    </span>
                    <span style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
                        / 20 đ
                    </span>
                </div>
                <div
                    style={{
                        height: 6,
                        background: "var(--color-background-accent)",
                        borderRadius: 999,
                        overflow: "hidden",
                    }}
                >
                    <div
                        style={{
                            height: "100%",
                            width: `${(report.consistencyScore / 20) * 100}%`,
                            background: "var(--color-warning)",
                            borderRadius: 999,
                        }}
                    />
                </div>
                <p
                    style={{
                        fontSize: 12,
                        color: "var(--color-text-muted)",
                        margin: 0,
                    }}
                >
                    Mức độ thường xuyên cập nhật và duy trì code trong 3 -
                    12 tháng gần nhất.
                </p>
            </div>

            <div className={styles.metricCardItem}>
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                    }}
                >
                    <span
                        style={{
                            fontSize: 13,
                            fontWeight: 700,
                            color: "var(--color-text-muted)",
                            textTransform: "uppercase",
                        }}
                    >
                        4. Quy mô & Đa dạng
                    </span>
                    <Layers size={18} color="var(--color-info)" />
                </div>
                <div
                    style={{
                        display: "flex",
                        alignItems: "baseline",
                        gap: 6,
                        margin: "6px 0",
                    }}
                >
                    <span className={styles.metricScore}>
                        {report.complexityScore}
                    </span>
                    <span style={{ fontSize: 13, color: "var(--color-text-muted)" }}>
                        / 15 đ
                    </span>
                </div>
                <div
                    style={{
                        height: 6,
                        background: "var(--color-background-accent)",
                        borderRadius: 999,
                        overflow: "hidden",
                    }}
                >
                    <div
                        style={{
                            height: "100%",
                            width: `${(report.complexityScore / 15) * 100}%`,
                            background: "var(--color-info)",
                            borderRadius: 999,
                        }}
                    />
                </div>
                <p
                    style={{
                        fontSize: 12,
                        color: "var(--color-text-muted)",
                        margin: 0,
                    }}
                >
                    Độ đa dạng ngôn ngữ và mức độ quan tâm từ cộng đồng
                    (Stars / Forks).
                </p>
            </div>
        </div>
    );
}

export default ReportMetrics;
