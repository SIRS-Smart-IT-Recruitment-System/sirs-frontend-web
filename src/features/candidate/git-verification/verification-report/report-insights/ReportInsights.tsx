import type { GithubRepository } from "../../../../../services/gitAnalysisService";
import styles from "../report-metrics/ReportMetrics.module.css";

export interface ReportSummary {
    scoringVersion?: number;
    evaluatedReposCount?: number;
    strengths?: string[];
    weaknesses?: string[];
    recommendation?: string;
}

function suggestions(repos: GithubRepository[]) {
    return repos.flatMap(repo => {
        const tasks = [];
        if (repo.hasReadme === false) tasks.push("viết README có hướng dẫn chạy dự án");
        if (repo.hasTests === false) tasks.push("thêm kiểm thử cho luồng chính và tình huống lỗi");
        if (repo.hasCiCd === false) tasks.push("thiết lập GitHub Actions để chạy kiểm thử khi có pull request");
        if (repo.candidateCommitCount === 0) tasks.push("kiểm tra email tác giả commit và tài khoản GitHub đã liên kết");
        return tasks.length ? [{ repo: repo.fullName, tasks }] : [];
    });
}

export default function ReportInsights({ summary, repos }: { summary: ReportSummary; repos: GithubRepository[] }) {
    const recommendations = suggestions(repos);
    return <section className={styles.metrics}>
        <h3>Gợi ý cho lần cập nhật tiếp theo</h3>
        {!!summary.strengths?.length && <p>{[...new Set(summary.strengths)].join(" ")}</p>}
        {recommendations.length ? <ul>{recommendations.map(({ repo, tasks }) =>
            <li key={repo}><strong>{repo}</strong> · {tasks.join(", ")}.</li>)}</ul>
            : <p>{summary.recommendation || "Gắn liên kết đến pull request tiêu biểu vào CV để làm rõ phần bạn thực hiện."}</p>}
    </section>;
}
