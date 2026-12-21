import type { GitVerificationReport } from "../../../../../services/gitAnalysisService";
import styles from "./ReportMetrics.module.css";

const metrics = [
    ["contributionScore", "Đóng góp", 35],
    ["bestPracticeScore", "Thực hành kỹ thuật", 30],
    ["consistencyScore", "Lần cập nhật gần nhất", 20],
    ["complexityScore", "Cộng đồng và ngôn ngữ", 15],
] as const;

type Scores = Partial<Pick<GitVerificationReport, typeof metrics[number][0]>>;

export default function ReportMetrics({ report, compact = false }: { report: Scores; compact?: boolean }) {
    return <section className={compact ? styles.compact : styles.metrics}>
        <h3>Điểm theo tiêu chí</h3>
        <dl>
            {metrics.map(([key, label, max]) => <div key={key}>
                <dt>{label}</dt>
                <dd><b>{report[key]?.toLocaleString("vi-VN") ?? "—"} / {max}</b></dd>
            </div>)}
        </dl>
    </section>;
}
