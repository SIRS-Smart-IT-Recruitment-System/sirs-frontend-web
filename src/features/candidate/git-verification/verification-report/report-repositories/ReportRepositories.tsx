import { ExternalLink } from "lucide-react";
import { GIT_LANGUAGE_COLORS } from "../../../../../constants/gitLanguageColors";
import type { GitVerificationReport } from "../../../../../services/gitAnalysisService";
import styles from "./ReportRepositories.module.css";

interface ReportRepositoriesProps {
    report: GitVerificationReport;
    evaluatedRepoCount: number;
}

function ReportRepositories({
    report,
    evaluatedRepoCount,
}: ReportRepositoriesProps) {
    return (
        <div className={styles.tableCleanCard}>
            <h4
                style={{
                    fontSize: 16,
                    fontWeight: 700,
                    margin: "0 0 14px 0",
                    color: "var(--color-text-primary)",
                }}
            >
                Chi tiết {evaluatedRepoCount} repository được chấm điểm
            </h4>
            <div style={{ overflowX: "auto" }}>
                <table className={styles.cleanTable}>
                    <thead>
                        <tr>
                            <th>Repository</th>
                            <th>Ngôn ngữ</th>
                            <th>Tỷ lệ đóng góp cá nhân</th>
                            <th>README</th>
                            <th>Unit Test</th>
                            <th>CI / CD</th>
                            <th>Điểm Repo</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(report.evaluatedRepositories ?? []).map((r) => (
                            <tr key={r.id}>
                                <td>
                                    <a
                                        href={r.repoUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        style={{
                                            color: "var(--color-primary)",
                                            textDecoration: "none",
                                            fontWeight: 700,
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: 4,
                                        }}
                                    >
                                        {r.repoName}
                                        <ExternalLink size={12} />
                                    </a>
                                    {r.description && (
                                        <span
                                            style={{
                                                display: "block",
                                                fontSize: 12,
                                                color: "var(--color-text-muted)",
                                                marginTop: 2,
                                                maxWidth: 260,
                                                whiteSpace: "nowrap",
                                                overflow: "hidden",
                                                textOverflow: "ellipsis",
                                            }}
                                        >
                                            {r.description}
                                        </span>
                                    )}
                                </td>
                                <td>
                                    <span
                                        style={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: 5,
                                            fontWeight: 700,
                                        }}
                                    >
                                        <span
                                            style={{
                                                width: 7,
                                                height: 7,
                                                borderRadius: "50%",
                                                backgroundColor:
                                                    GIT_LANGUAGE_COLORS[
                                                        r.primaryLanguage ||
                                                            ""
                                                    ] || "var(--color-text-muted)",
                                            }}
                                        />
                                        {r.primaryLanguage || "Khác"}
                                    </span>
                                </td>
                                <td>
                                    <strong>
                                        {r.totalCommitCount > 0
                                            ? `${Math.round(r.candidateCommitRatio * 100)}%`
                                            : "Chưa có dữ liệu"}
                                    </strong>
                                    <span
                                        style={{
                                            fontSize: 11,
                                            color: "var(--color-text-muted)",
                                            display: "block",
                                        }}
                                    >
                                        ({r.candidateCommitCount || 0}/
                                        {r.totalCommitCount || 0} commits)
                                    </span>
                                </td>
                                <td>
                                    {r.hasReadme ? (
                                        <span
                                            style={{
                                                color: "var(--color-success)",
                                                fontWeight: 700,
                                                fontSize: 12,
                                                background: "var(--color-success-bg)",
                                                padding: "3px 8px",
                                                borderRadius: 6,
                                            }}
                                        >
                                            Có
                                        </span>
                                    ) : (
                                        <span
                                            style={{
                                                color: "var(--color-text-muted)",
                                                fontSize: 12,
                                            }}
                                        >
                                            — Chưa
                                        </span>
                                    )}
                                </td>
                                <td>
                                    {r.hasTests ? (
                                        <span
                                            style={{
                                                color: "var(--color-success)",
                                                fontWeight: 700,
                                                fontSize: 12,
                                                background: "var(--color-success-bg)",
                                                padding: "3px 8px",
                                                borderRadius: 6,
                                            }}
                                        >
                                            Có
                                        </span>
                                    ) : (
                                        <span
                                            style={{
                                                color: "var(--color-text-muted)",
                                                fontSize: 12,
                                            }}
                                        >
                                            — Chưa
                                        </span>
                                    )}
                                </td>
                                <td>
                                    {r.hasCiCd ? (
                                        <span
                                            style={{
                                                color: "var(--color-success)",
                                                fontWeight: 700,
                                                fontSize: 12,
                                                background: "var(--color-success-bg)",
                                                padding: "3px 8px",
                                                borderRadius: 6,
                                            }}
                                        >
                                            Có
                                        </span>
                                    ) : (
                                        <span
                                            style={{
                                                color: "var(--color-text-muted)",
                                                fontSize: 12,
                                            }}
                                        >
                                            — Chưa
                                        </span>
                                    )}
                                </td>
                                <td>
                                    <strong
                                        style={{
                                            fontSize: 15,
                                            color: "var(--color-primary)",
                                        }}
                                    >
                                        {r.repoScore == null
                                            ? "—"
                                            : `${r.repoScore} đ`}
                                    </strong>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default ReportRepositories;
