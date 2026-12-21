import { CircleCheck, Search } from "lucide-react";
import type { ReportSummary } from "../../../../services/gitAnalysisService";
import styles from "./GitFeedback.module.css";

export default function GitFeedback({ summary }: { summary: ReportSummary }) {
    const { strengths, weaknesses, feedbackSource } = summary;
    if (feedbackSource !== "openai" && feedbackSource !== "rules") return null;
    if (!strengths?.length && !weaknesses?.length) return null;

    return <section className={styles.feedback} aria-label="Nhận xét về kho mã">
        <div className={styles.groups}>
            {!!strengths?.length && <div>
                <h4><CircleCheck size={17} aria-hidden="true" />Điểm mạnh</h4>
                <ul>{strengths.map((line, i) => <li key={i}>{line}</li>)}</ul>
            </div>}
            {!!weaknesses?.length && <div>
                <h4><Search size={17} aria-hidden="true" />Điểm cần cải thiện</h4>
                <ul>{weaknesses.map((line, i) => <li key={i}>{line}</li>)}</ul>
            </div>}
        </div>
        <small>{feedbackSource === "openai"
            ? "AI nhận xét dựa trên dữ liệu Git tổng hợp. Hãy đối chiếu với kho mã gốc."
            : "Nhận xét theo quy tắc của SIRS dựa trên các kho mã đã chọn."}</small>
    </section>;
}
