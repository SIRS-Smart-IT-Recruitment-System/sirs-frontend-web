import {
    Clock,
    Layers,
    ShieldCheck,
    TrendingUp,
} from "lucide-react";
import type { GitVerificationReport } from "../../../../services/gitAnalysisService";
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
                            color: "#64748B",
                            textTransform: "uppercase",
                        }}
                    >
                        1. Đóng góp thực tế
                    </span>
                    <TrendingUp size={18} color="#2563EB" />
                </div>
                <div
                    style={{
                        display: "flex",
                        alignItems: "baseline",
                        gap: 6,
                        margin: "6px 0",
                    }}
                >
                    <span
                        style={{
                            fontSize: 26,
                            fontWeight: 800,
                            color: "#0F172A",
                        }}
                    >
                        {report.contributionScore}
                    </span>
                    <span style={{ fontSize: 13, color: "#94A3B8" }}>
                        / 35 đ
                    </span>
                </div>
                <div
                    style={{
                        height: 6,
                        background: "#F1F5F9",
                        borderRadius: 999,
                        overflow: "hidden",
                    }}
                >
                    <div
                        style={{
                            height: "100%",
                            width: `${(report.contributionScore / 35) * 100}%`,
                            background: "#2563EB",
                            borderRadius: 999,
                        }}
                    />
                </div>
                <p
                    style={{
                        fontSize: 12,
                        color: "#64748B",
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
                            color: "#64748B",
                            textTransform: "uppercase",
                        }}
                    >
                        2. Chuẩn Best Practices
                    </span>
                    <ShieldCheck size={18} color="#10B981" />
                </div>
                <div
                    style={{
                        display: "flex",
                        alignItems: "baseline",
                        gap: 6,
                        margin: "6px 0",
                    }}
                >
                    <span
                        style={{
                            fontSize: 26,
                            fontWeight: 800,
                            color: "#0F172A",
                        }}
                    >
                        {report.bestPracticeScore}
                    </span>
                    <span style={{ fontSize: 13, color: "#94A3B8" }}>
                        / 30 đ
                    </span>
                </div>
                <div
                    style={{
                        height: 6,
                        background: "#F1F5F9",
                        borderRadius: 999,
                        overflow: "hidden",
                    }}
                >
                    <div
                        style={{
                            height: "100%",
                            width: `${(report.bestPracticeScore / 30) * 100}%`,
                            background: "#10B981",
                            borderRadius: 999,
                        }}
                    />
                </div>
                <p
                    style={{
                        fontSize: 12,
                        color: "#64748B",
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
                            color: "#64748B",
                            textTransform: "uppercase",
                        }}
                    >
                        3. Kỷ luật & Đều đặn
                    </span>
                    <Clock size={18} color="#F59E0B" />
                </div>
                <div
                    style={{
                        display: "flex",
                        alignItems: "baseline",
                        gap: 6,
                        margin: "6px 0",
                    }}
                >
                    <span
                        style={{
                            fontSize: 26,
                            fontWeight: 800,
                            color: "#0F172A",
                        }}
                    >
                        {report.consistencyScore}
                    </span>
                    <span style={{ fontSize: 13, color: "#94A3B8" }}>
                        / 20 đ
                    </span>
                </div>
                <div
                    style={{
                        height: 6,
                        background: "#F1F5F9",
                        borderRadius: 999,
                        overflow: "hidden",
                    }}
                >
                    <div
                        style={{
                            height: "100%",
                            width: `${(report.consistencyScore / 20) * 100}%`,
                            background: "#F59E0B",
                            borderRadius: 999,
                        }}
                    />
                </div>
                <p
                    style={{
                        fontSize: 12,
                        color: "#64748B",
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
                            color: "#64748B",
                            textTransform: "uppercase",
                        }}
                    >
                        4. Quy mô & Đa dạng
                    </span>
                    <Layers size={18} color="#8B5CF6" />
                </div>
                <div
                    style={{
                        display: "flex",
                        alignItems: "baseline",
                        gap: 6,
                        margin: "6px 0",
                    }}
                >
                    <span
                        style={{
                            fontSize: 26,
                            fontWeight: 800,
                            color: "#0F172A",
                        }}
                    >
                        {report.complexityScore}
                    </span>
                    <span style={{ fontSize: 13, color: "#94A3B8" }}>
                        / 15 đ
                    </span>
                </div>
                <div
                    style={{
                        height: 6,
                        background: "#F1F5F9",
                        borderRadius: 999,
                        overflow: "hidden",
                    }}
                >
                    <div
                        style={{
                            height: "100%",
                            width: `${(report.complexityScore / 15) * 100}%`,
                            background: "#8B5CF6",
                            borderRadius: 999,
                        }}
                    />
                </div>
                <p
                    style={{
                        fontSize: 12,
                        color: "#64748B",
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
