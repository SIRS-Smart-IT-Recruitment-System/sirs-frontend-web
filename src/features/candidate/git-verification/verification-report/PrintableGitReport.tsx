import logo from "../../../../assets/logo.png";
import type { GitVerificationReport } from "../../../../services/gitAnalysisService";
import type { ReportSummary } from "./report-insights/ReportInsights";
import styles from "./VerificationReport.module.css";

interface PrintableGitReportProps {
    report: GitVerificationReport;
    summary: ReportSummary;
    candidateName?: string;
    githubUsername?: string;
}

const criteria = [
    ["contributionScore", "Đóng góp", "Tỷ lệ commit của ứng viên trong kho mã", 35],
    ["bestPracticeScore", "Thực hành kỹ thuật", "README, kiểm thử, CI/CD và quy ước commit", 30],
    ["consistencyScore", "Tính nhất quán", "Thời gian từ lần đẩy mã gần nhất", 20],
    ["complexityScore", "Quy mô và đa dạng", "Số sao, lượt fork và số ngôn ngữ", 15],
] as const;

const format = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });
const score = (value: number) => Number.isFinite(value) ? format.format(value) : "—";
const presence = (value: boolean) => value == null ? "—" : value ? "Có" : "Chưa";

function Repositories({ repos }: { repos: GitVerificationReport["evaluatedRepositories"] }) {
    if (!repos?.length) return <p>Báo cáo này chưa lưu chi tiết kho mã.</p>;

    return (
        <table className={styles.repos}>
            <thead>
                <tr>
                    <th scope="col">Kho mã và ngôn ngữ</th>
                    <th scope="col">Đóng góp</th>
                    <th scope="col">README</th>
                    <th scope="col">Kiểm thử</th>
                    <th scope="col">CI/CD</th>
                    <th scope="col">Điểm</th>
                </tr>
            </thead>
            <tbody>
                {repos.map(repo => (
                    <tr key={repo.id}>
                        <th scope="row">
                            <a href={repo.repoUrl}>{repo.fullName || repo.repoName}</a>
                            <small>{repo.primaryLanguage || "Chưa rõ ngôn ngữ"}</small>
                        </th>
                        <td>
                            {repo.totalCommitCount > 0 && Number.isFinite(repo.candidateCommitRatio) ? (
                                <>
                                    {Math.round(repo.candidateCommitRatio * 100)}%
                                    <small>{repo.candidateCommitCount ?? "—"}/{repo.totalCommitCount} commit</small>
                                </>
                            ) : "—"}
                        </td>
                        <td>{presence(repo.hasReadme)}</td>
                        <td>{presence(repo.hasTests)}</td>
                        <td>{presence(repo.hasCiCd)}</td>
                        <td>{score(repo.repoScore)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

export default function PrintableGitReport({
    report, summary, candidateName, githubUsername,
}: PrintableGitReportProps) {
    const analyzed = new Date(report.analyzedAt);
    const count = summary.evaluatedReposCount ?? report.evaluatedRepositories?.length;
    const groups = [
        { title: "Điểm mạnh", items: summary.strengths },
        { title: "Cần cải thiện", items: summary.weaknesses },
    ].filter(group => group.items?.length);

    return (
        <article className={styles.sheet}>
            <header className={styles.masthead}>
                <img src={logo} alt="SIRS" />
                {report.analyzedAt && Number.isFinite(analyzed.getTime()) && (
                    <span>Phân tích lúc {analyzed.toLocaleString("vi-VN")}</span>
                )}
            </header>
            <div className={styles.overview}>
                <div>
                    <h1>Báo cáo năng lực Git</h1>
                    <p>
                        <strong>{candidateName?.trim()}</strong>
                        {githubUsername && <span> @{githubUsername}</span>}
                    </p>
                </div>
                <p className={styles.total}><strong>{score(report.overallScore)}</strong> / 100</p>
            </div>

            {summary.scoringVersion !== 2 ? (
                <p>
                    Báo cáo theo cách chấm cũ{count ? ` trên ${count} kho mã` : ""}.
                    Hãy phân tích lại để xem điểm từng tiêu chí và chi tiết kho mã.
                </p>
            ) : (
                <>
                    <h2>Điểm theo tiêu chí</h2>
                    <table className={styles.criteria}>
                        <thead>
                            <tr>
                                <th scope="col">Tiêu chí</th>
                                <th scope="col">Căn cứ đánh giá</th>
                                <th scope="col">Điểm</th>
                            </tr>
                        </thead>
                        <tbody>
                            {criteria.map(([key, label, basis, max]) => (
                                <tr key={key}>
                                    <th scope="row">{label}</th>
                                    <td>{basis}</td>
                                    <td>{score(report[key])} / {max}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <h2>Kho mã đã đánh giá{count ? ` (${count})` : ""}</h2>
                    <Repositories repos={report.evaluatedRepositories} />
                    {(groups.length > 0 || summary.recommendation) && (
                        <section className={styles.insights}>
                            <h2>Nhận xét và đề xuất</h2>
                            <div>
                                {groups.map(({ title, items }) => (
                                    <div key={title}>
                                        <strong>{title}</strong>
                                        <ul>{items?.map((item, i) => <li key={i}>{item}</li>)}</ul>
                                    </div>
                                ))}
                            </div>
                            {summary.recommendation && <p>{summary.recommendation}</p>}
                        </section>
                    )}
                </>
            )}
        </article>
    );
}
