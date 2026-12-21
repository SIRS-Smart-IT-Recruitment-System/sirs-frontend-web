import type { GitVerificationReport } from "../../../../../services/gitAnalysisService";
import styles from "./ReportMetrics.module.css";

const metrics = [
    ["contributionScore", "Đóng góp", 35, "35 × số commit của ứng viên chia cho tổng số commit. Kho không có commit được 0 điểm."],
    ["bestPracticeScore", "Thực hành kỹ thuật", 30, "README và kiểm thử mỗi mục 10 điểm. CI/CD và Conventional Commits mỗi mục 5 điểm."],
    ["consistencyScore", "Lần cập nhật gần nhất", 20, "Tính từ lần đẩy mã của kho đến ngày chấm theo số tháng tròn. Tối đa 3, 6, 12 tháng lần lượt được 20, 15, 10 điểm. Lâu hơn được 5 điểm, thiếu ngày được 0."],
    ["complexityScore", "Cộng đồng và ngôn ngữ", 15, "Mỗi sao 2 điểm, mỗi lượt fork 3 điểm, cộng tối đa 10 điểm. Một ngôn ngữ được thêm 2 điểm, từ hai ngôn ngữ được thêm 5 điểm."],
] as const;

type Scores = Partial<Pick<GitVerificationReport, typeof metrics[number][0]>>;

export default function ReportMetrics({ report, compact = false }: { report: Scores; compact?: boolean }) {
    return <section className={compact ? styles.compact : styles.metrics}>
        <h3>Cách tính điểm Git</h3>
        <p>SIRS chấm từng kho mã, lấy trung bình từng tiêu chí và làm tròn đến một chữ số thập phân trước khi cộng.</p>
        <dl>
            {metrics.map(([key, label, max, explanation]) => <div key={key}>
                <dt>{label}</dt>
                <dd><b>{report[key]?.toLocaleString("vi-VN") ?? "—"} / {max}</b><span>{explanation}</span></dd>
            </div>)}
        </dl>
        <p>Ngày cập nhật và mức độ quan tâm thuộc về cả dự án. Hãy đối chiếu phần việc cá nhân qua mã nguồn, pull request và trao đổi khi phỏng vấn.</p>
    </section>;
}
